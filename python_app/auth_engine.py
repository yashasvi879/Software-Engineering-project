"""Server-side farmer authentication and Email/SMS OTP password reset engine."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import sys
import threading
import time
import urllib.parse
import urllib.request
from email.message import EmailMessage
from pathlib import Path
from typing import Any, Dict, Tuple

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

ROOT_DIR = Path(__file__).resolve().parent.parent
USERS_STORE_PATH = ROOT_DIR / ".agrovision_users.json"

_LOCK = threading.Lock()
_RUNTIME_SECRET = secrets.token_bytes(32)
_OTP_STORE: Dict[str, Dict[str, Any]] = {}
_VERIFIED_TOKENS: Dict[str, Dict[str, Any]] = {}

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
OTP_RE = re.compile(r"^\d{6}$")
_ALLOWED_PURPOSES = {"reset", "login", "verify", "register"}


class GatewayNotConfiguredError(RuntimeError):
    """Raised when live SMS or Email OTP provider credentials are not configured."""


_SENTINEL_VALUES = {
    "null",
    "none",
    "nil",
    "undefined",
    "false",
    "true",
    "nan",
    "na",
    "n/a",
    "unset",
    "empty",
    "placeholder",
    "changeme",
    "test",
    "demo",
}


def _is_real_config_value(val: str) -> bool:
    cleaned = str(val or "").strip()
    if not cleaned:
        return False
    lower = cleaned.lower()
    if lower in _SENTINEL_VALUES:
        return False
    if cleaned.startswith(("MY_", "YOUR_", "<")) or cleaned.endswith(">"):
        return False
    return True


def _env_var(name: str, default: str = "") -> str:
    val = os.environ.get(name, "").strip()
    if _is_real_config_value(val):
        return val
    env_path = ROOT_DIR / ".env"
    if env_path.is_file():
        try:
            for line in env_path.read_text(encoding="utf-8").splitlines():
                stripped = line.strip()
                if not stripped or stripped.startswith("#") or "=" not in stripped:
                    continue
                k, v = stripped.split("=", 1)
                if k.strip() == name:
                    cleaned = v.strip().strip('"').strip("'")
                    if _is_real_config_value(cleaned):
                        return cleaned
        except Exception:
            pass
    return default


def normalize_identifier(raw: str) -> Tuple[str, str]:
    """Validate and normalize either an email address or a 10-digit Indian phone number."""
    cleaned = str(raw or "").strip()
    if not cleaned:
        raise ValueError("Enter a valid email address or 10-digit mobile number.")

    if "@" in cleaned:
        lower = cleaned.lower()
        if not EMAIL_RE.match(lower) or len(lower) > 160:
            raise ValueError("Enter a valid email address (e.g., farmer@example.com).")
        return lower, "email"

    digits = re.sub(r"\D", "", cleaned)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if len(digits) != 10:
        raise ValueError("Enter a valid 10-digit mobile number or email address.")
    return digits, "phone"


def mask_contact(identifier: str, contact_type: str) -> str:
    if contact_type == "email":
        local, domain = identifier.split("@", 1)
        prefix = local[:2] if len(local) >= 2 else local[:1]
        return f"{prefix}***@{domain}"
    return f"******{identifier[-4:]}"


def _hash_password(password: str, salt_hex: str | None = None) -> Tuple[str, str]:
    salt = bytes.fromhex(salt_hex) if salt_hex else secrets.token_bytes(16)
    derived = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=32)
    return derived.hex(), salt.hex()


def _verify_password(password: str, stored_hash: str, salt_hex: str) -> bool:
    derived_hex, _ = _hash_password(password, salt_hex)
    return hmac.compare_digest(derived_hex, stored_hash)


def _otp_hmac(identifier: str, otp: str) -> str:
    msg = f"{identifier}:{otp}".encode("utf-8")
    return hmac.new(_RUNTIME_SECRET, msg, hashlib.sha256).hexdigest()


def _format_target(identifier: str, contact_type: str) -> str:
    return f"+91 {identifier}" if contact_type == "phone" else identifier


def _issue_session_token(identifier: str) -> str:
    payload = json.dumps({"sub": identifier, "iat": int(time.time())}, separators=(",", ":")).encode("utf-8")
    sig = hmac.new(_RUNTIME_SECRET, payload, hashlib.sha256).hexdigest()
    return f"{base64.urlsafe_b64encode(payload).decode('ascii')}.{sig}"


def _issue_verification_token(identifier: str, purpose: str) -> str:
    jti = secrets.token_urlsafe(16)
    exp = int(time.time()) + 600
    msg = f"{jti}:{identifier}:{purpose}:{exp}".encode("utf-8")
    sig = hmac.new(_RUNTIME_SECRET, msg, hashlib.sha256).hexdigest()
    _VERIFIED_TOKENS[jti] = {
        "identifier": identifier,
        "purpose": purpose,
        "expiresAt": exp,
    }
    return f"{jti}.{exp}.{sig}"


def _consume_verification_token(token: str, identifier: str, allowed_purposes: Tuple[str, ...]) -> None:
    parts = str(token or "").strip().split(".")
    if len(parts) != 3:
        raise PermissionError("Invalid or missing OTP verification token. Please verify OTP for this number first.")
    jti, exp_str, sig = parts
    entry = _VERIFIED_TOKENS.get(jti)
    if not entry:
        raise PermissionError("OTP verification has expired or was already used. Please request and verify a new OTP.")
    if time.time() > float(entry["expiresAt"]):
        _VERIFIED_TOKENS.pop(jti, None)
        raise PermissionError("OTP verification expired. Please request and verify a new OTP.")
    if not hmac.compare_digest(str(entry["identifier"]), identifier):
        raise PermissionError("This OTP verification belongs to a different number. Verify OTP for the entered number.")
    purpose = str(entry.get("purpose") or "")
    if purpose not in allowed_purposes:
        raise PermissionError("OTP verification purpose mismatch. Please request a new OTP.")
    expected_msg = f"{jti}:{identifier}:{purpose}:{exp_str}".encode("utf-8")
    expected_sig = hmac.new(_RUNTIME_SECRET, expected_msg, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected_sig, sig):
        raise PermissionError("Invalid OTP verification signature. Please verify again.")
    _VERIFIED_TOKENS.pop(jti, None)


def _load_users() -> Dict[str, Dict[str, Any]]:
    if not USERS_STORE_PATH.is_file():
        return {}
    try:
        raw = json.loads(USERS_STORE_PATH.read_text(encoding="utf-8"))
        return raw if isinstance(raw, dict) else {}
    except Exception:
        return {}


def _save_users(users: Dict[str, Dict[str, Any]]) -> None:
    USERS_STORE_PATH.write_text(json.dumps(users, indent=2, ensure_ascii=False), encoding="utf-8")


def _send_live_email_otp(to_email: str, otp: str) -> str | None:
    last_error: Exception | None = None

    resend_key = _env_var("RESEND_API_KEY")
    if resend_key.startswith("re_") and len(resend_key) >= 16:
        from_addr = _env_var("SMTP_FROM", "Agrovision <onboarding@resend.dev>")
        if "@" not in from_addr:
            from_addr = "Agrovision <onboarding@resend.dev>"
        body = json.dumps(
            {
                "from": from_addr,
                "to": [to_email],
                "subject": "Agrovision Password Reset OTP",
                "text": (
                    f"Your Agrovision verification OTP is {otp}. "
                    "It expires in 10 minutes. Do not share this code with anyone."
                ),
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=body,
            headers={
                "Authorization": f"Bearer {resend_key}",
                "Content-Type": "application/json",
                "User-Agent": "Agrovision/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=12.0) as resp:
                if 200 <= resp.status < 300:
                    return "email_resend"
            last_error = RuntimeError("Resend email delivery failed.")
        except Exception as exc:
            last_error = exc

    smtp_host = _env_var("SMTP_HOST")
    smtp_user = _env_var("SMTP_USER")
    smtp_pass = _env_var("SMTP_PASS")
    if "." in smtp_host and len(smtp_host) >= 4 and len(smtp_user) >= 3 and len(smtp_pass) >= 3:
        try:
            smtp_port = int(_env_var("SMTP_PORT", "587") or 587)
            if not (1 <= smtp_port <= 65535):
                smtp_port = 587
        except ValueError:
            smtp_port = 587
        from_addr = _env_var("SMTP_FROM", smtp_user)
        if "@" not in from_addr:
            from_addr = smtp_user
        msg = EmailMessage()
        msg["Subject"] = "Agrovision Password Reset OTP"
        msg["From"] = from_addr
        msg["To"] = to_email
        msg.set_content(
            f"Hello Farmer,\n\nYour Agrovision password reset OTP is: {otp}\n\n"
            "This code is valid for 10 minutes. Do not share it with anyone.\n"
        )
        try:
            if smtp_port == 465:
                with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=12.0) as server:
                    server.login(smtp_user, smtp_pass)
                    server.send_message(msg)
            else:
                with smtplib.SMTP(smtp_host, smtp_port, timeout=12.0) as server:
                    server.starttls()
                    server.login(smtp_user, smtp_pass)
                    server.send_message(msg)
            return "email_smtp"
        except Exception as exc:
            last_error = exc

    if last_error is not None:
        raise last_error
    return None


def _send_live_sms_otp(phone_10: str, otp: str) -> str | None:
    last_error: Exception | None = None

    tw_sid = _env_var("TWILIO_ACCOUNT_SID")
    tw_token = _env_var("TWILIO_AUTH_TOKEN")
    tw_from = _env_var("TWILIO_FROM")
    if tw_sid.startswith("AC") and len(tw_sid) >= 20 and len(tw_token) >= 16 and len(tw_from) >= 6:
        url = f"https://api.twilio.com/2010-04-01/Accounts/{urllib.parse.quote(tw_sid)}/Messages.json"
        twilio_fields = {
            "To": f"+91{phone_10}",
            "Body": f"Your Agrovision verification OTP is {otp}. Valid for 10 minutes.",
        }
        if tw_from.startswith("MG") and len(tw_from) >= 20:
            twilio_fields["MessagingServiceSid"] = tw_from
        else:
            twilio_fields["From"] = tw_from
        form = urllib.parse.urlencode(twilio_fields).encode("utf-8")
        creds = base64.b64encode(f"{tw_sid}:{tw_token}".encode("utf-8")).decode("ascii")
        req = urllib.request.Request(
            url,
            data=form,
            headers={
                "Authorization": f"Basic {creds}",
                "Content-Type": "application/x-www-form-urlencoded",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=12.0) as resp:
                if 200 <= resp.status < 300:
                    return "sms_twilio"
            last_error = RuntimeError("Twilio SMS delivery failed.")
        except Exception as exc:
            last_error = exc

    fast2sms_key = _env_var("FAST2SMS_API_KEY")
    if len(fast2sms_key) >= 16:
        form = urllib.parse.urlencode(
            {
                "route": "q",
                "message": f"Your Agrovision verification OTP is {otp}. Valid for 10 minutes.",
                "language": "english",
                "numbers": phone_10,
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            "https://www.fast2sms.com/dev/bulkV2",
            data=form,
            headers={
                "authorization": fast2sms_key,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=12.0) as resp:
                raw_body = resp.read().decode("utf-8", "ignore")
                if 200 <= resp.status < 300:
                    try:
                        parsed = json.loads(raw_body)
                        if isinstance(parsed, dict) and parsed.get("return") is False:
                            msg = parsed.get("message") or "Fast2SMS rejected the SMS request."
                            raise RuntimeError(str(msg))
                    except json.JSONDecodeError:
                        pass
                    return "sms_fast2sms"
            last_error = RuntimeError("Fast2SMS delivery failed.")
        except Exception as exc:
            last_error = exc

    if last_error is not None:
        raise last_error
    return None


def register_farmer(payload: Dict[str, Any]) -> Dict[str, Any]:
    identifier, contact_type = normalize_identifier(str(payload.get("identifier") or ""))
    password = str(payload.get("password") or "").strip()
    verification_token = str(payload.get("verificationToken") or "").strip()
    if len(password) < 4 or len(password) > 128:
        raise ValueError("Password or PIN must be between 4 and 128 characters.")

    pwd_hash, salt_hex = _hash_password(password)
    profile_data = payload.get("profile") if isinstance(payload.get("profile"), dict) else {}

    with _LOCK:
        phone_verified = False
        if verification_token:
            _consume_verification_token(verification_token, identifier, ("verify", "register"))
            phone_verified = True
        users = _load_users()
        users[identifier] = {
            "identifier": identifier,
            "contactType": contact_type,
            "passwordHash": pwd_hash,
            "salt": salt_hex,
            "verified": phone_verified,
            "profile": profile_data,
            "updatedAt": int(time.time()),
        }
        _save_users(users)

    return {
        "ok": True,
        "identifier": identifier,
        "contactType": contact_type,
        "verified": phone_verified,
        "authToken": _issue_session_token(identifier),
        "profile": profile_data,
    }


def login_farmer(payload: Dict[str, Any]) -> Dict[str, Any]:
    identifier, contact_type = normalize_identifier(str(payload.get("identifier") or ""))
    password = str(payload.get("password") or "").strip()
    if len(password) < 4:
        raise ValueError("Enter a valid password or PIN (minimum 4 characters).")

    with _LOCK:
        users = _load_users()
        account = users.get(identifier)

    if account:
        if not _verify_password(password, account.get("passwordHash", ""), account.get("salt", "")):
            raise PermissionError("Incorrect password or PIN. Try again or use Forgot Password.")
        return {
            "ok": True,
            "identifier": identifier,
            "contactType": contact_type,
            "authToken": _issue_session_token(identifier),
            "profile": account.get("profile") or {},
        }

    # Built-in quick-start demo credential when 9876543210 has not been customized yet
    if identifier == "9876543210" and password == "1234":
        return {
            "ok": True,
            "identifier": identifier,
            "contactType": contact_type,
            "authToken": _issue_session_token(identifier),
            "profile": {},
        }

    raise PermissionError(
        "No matching account found or incorrect password. Create a New Farmer profile or use Forgot Password."
    )


def send_forgot_password_otp(payload: Dict[str, Any]) -> Dict[str, Any]:
    identifier, contact_type = normalize_identifier(str(payload.get("identifier") or ""))
    require_phone = bool(payload.get("requirePhone", False))
    if require_phone and contact_type != "phone":
        raise ValueError("Enter a valid 10-digit mobile number to receive OTP.")

    purpose = str(payload.get("purpose") or "reset").strip().lower()
    if purpose not in _ALLOWED_PURPOSES:
        purpose = "reset"
    now = time.time()

    with _LOCK:
        existing = _OTP_STORE.get(identifier)
        if existing and now < float(existing.get("cooldownUntil", 0)):
            wait_sec = max(1, int(existing["cooldownUntil"] - now))
            raise LookupError(f"Please wait {wait_sec}s before requesting another OTP.")

        otp = f"{secrets.randbelow(900000) + 100000}"
        _OTP_STORE[identifier] = {
            "otpHash": _otp_hmac(identifier, otp),
            "contactType": contact_type,
            "purpose": purpose,
            "expiresAt": now + 600,
            "cooldownUntil": now + 30,
            "attemptsLeft": 5,
        }

    delivery_mode: str | None = None
    try:
        if contact_type == "email":
            delivery_mode = _send_live_email_otp(identifier, otp)
        else:
            delivery_mode = _send_live_sms_otp(identifier, otp)
    except Exception:
        with _LOCK:
            _OTP_STORE.pop(identifier, None)
        raise

    masked = mask_contact(identifier, contact_type)
    formatted_target = _format_target(identifier, contact_type)
    if delivery_mode:
        sys.stdout.write(f"[agrovision] OTP dispatched via {delivery_mode} for {masked}\n")
        sys.stdout.flush()
        return {
            "ok": True,
            "identifier": identifier,
            "contactType": contact_type,
            "formattedTarget": formatted_target,
            "maskedTarget": masked,
            "purpose": purpose,
            "deliveryMode": delivery_mode,
            "expiresInSeconds": 600,
            "cooldownSeconds": 30,
        }

    # Preview fallback when SMTP or SMS credentials are not configured
    sys.stdout.write(f"[agrovision] Local OTP preview for {masked}: {otp}\n")
    sys.stdout.flush()
    return {
        "ok": True,
        "identifier": identifier,
        "contactType": contact_type,
        "formattedTarget": formatted_target,
        "maskedTarget": masked,
        "purpose": purpose,
        "deliveryMode": "sandbox_preview",
        "previewOtp": otp,
        "expiresInSeconds": 600,
        "cooldownSeconds": 30,
    }


send_otp = send_forgot_password_otp


def verify_otp(payload: Dict[str, Any]) -> Dict[str, Any]:
    identifier, contact_type = normalize_identifier(str(payload.get("identifier") or ""))
    require_phone = bool(payload.get("requirePhone", False))
    if require_phone and contact_type != "phone":
        raise ValueError("Enter a valid 10-digit mobile number.")

    otp = re.sub(r"\D", "", str(payload.get("otp") or "").strip())
    if not OTP_RE.match(otp):
        raise ValueError("Enter the 6-digit verification OTP.")

    purpose = str(payload.get("purpose") or "verify").strip().lower()
    if purpose not in _ALLOWED_PURPOSES:
        purpose = "verify"

    now = time.time()
    formatted_target = _format_target(identifier, contact_type)

    with _LOCK:
        entry = _OTP_STORE.get(identifier)
        if not entry:
            raise PermissionError(f"No active OTP found for {formatted_target}. Request an OTP for this number first.")
        if now > float(entry["expiresAt"]):
            _OTP_STORE.pop(identifier, None)
            raise PermissionError("OTP has expired. Please request a new OTP.")
        if int(entry["attemptsLeft"]) <= 0:
            _OTP_STORE.pop(identifier, None)
            raise PermissionError("Too many incorrect OTP attempts. Request a new OTP.")

        expected_hash = entry["otpHash"]
        candidate_hash = _otp_hmac(identifier, otp)
        if not hmac.compare_digest(expected_hash, candidate_hash):
            entry["attemptsLeft"] = int(entry["attemptsLeft"]) - 1
            remaining = entry["attemptsLeft"]
            if remaining <= 0:
                _OTP_STORE.pop(identifier, None)
                raise PermissionError("OTP invalidated after too many wrong attempts. Request a new OTP.")
            raise PermissionError(f"Incorrect OTP for {formatted_target}. {remaining} attempt(s) remaining.")

        # OTP verified for this exact number/identifier: consume immediately
        _OTP_STORE.pop(identifier, None)

        if purpose == "login":
            users = _load_users()
            account = users.get(identifier) or {}
            return {
                "ok": True,
                "verified": True,
                "identifier": identifier,
                "contactType": contact_type,
                "formattedTarget": formatted_target,
                "authToken": _issue_session_token(identifier),
                "profile": account.get("profile") or {},
                "message": f"Number {formatted_target} verified. Signed in.",
            }

        token = _issue_verification_token(identifier, purpose)
        return {
            "ok": True,
            "verified": True,
            "identifier": identifier,
            "contactType": contact_type,
            "formattedTarget": formatted_target,
            "purpose": purpose,
            "verificationToken": token,
            "expiresInSeconds": 600,
            "message": f"OTP verified for {formatted_target}.",
        }


def reset_password_with_otp(payload: Dict[str, Any]) -> Dict[str, Any]:
    identifier, contact_type = normalize_identifier(str(payload.get("identifier") or ""))
    verification_token = str(payload.get("verificationToken") or "").strip()
    otp = re.sub(r"\D", "", str(payload.get("otp") or "").strip())
    new_password = str(payload.get("newPassword") or "").strip()

    if len(new_password) < 4 or len(new_password) > 128:
        raise ValueError("New password or PIN must be between 4 and 128 characters.")

    if not verification_token and not OTP_RE.match(otp):
        raise ValueError("Enter the 6-digit verification OTP or verify your number first.")

    now = time.time()
    formatted_target = _format_target(identifier, contact_type)

    with _LOCK:
        if verification_token:
            _consume_verification_token(verification_token, identifier, ("reset", "verify"))
        else:
            entry = _OTP_STORE.get(identifier)
            if not entry:
                raise PermissionError(f"No active OTP found for {formatted_target}. Request a new OTP first.")
            if now > float(entry["expiresAt"]):
                _OTP_STORE.pop(identifier, None)
                raise PermissionError("OTP has expired. Please request a new OTP.")
            if int(entry["attemptsLeft"]) <= 0:
                _OTP_STORE.pop(identifier, None)
                raise PermissionError("Too many incorrect OTP attempts. Request a new OTP.")

            expected_hash = entry["otpHash"]
            candidate_hash = _otp_hmac(identifier, otp)
            if not hmac.compare_digest(expected_hash, candidate_hash):
                entry["attemptsLeft"] = int(entry["attemptsLeft"]) - 1
                remaining = entry["attemptsLeft"]
                if remaining <= 0:
                    _OTP_STORE.pop(identifier, None)
                    raise PermissionError("OTP invalidated after too many wrong attempts. Request a new OTP.")
                raise PermissionError(f"Incorrect OTP for {formatted_target}. {remaining} attempt(s) remaining.")
            _OTP_STORE.pop(identifier, None)

        pwd_hash, salt_hex = _hash_password(new_password)
        users = _load_users()
        existing_user = users.get(identifier, {})
        users[identifier] = {
            "identifier": identifier,
            "contactType": contact_type,
            "passwordHash": pwd_hash,
            "salt": salt_hex,
            "verified": True,
            "profile": existing_user.get("profile") or {},
            "updatedAt": int(now),
        }
        _save_users(users)

    return {
        "ok": True,
        "identifier": identifier,
        "contactType": contact_type,
        "formattedTarget": formatted_target,
        "message": "Password updated successfully. You can now sign in.",
    }
