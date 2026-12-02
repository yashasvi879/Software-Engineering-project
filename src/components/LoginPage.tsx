import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Leaf,
  Mail,
  Phone,
  ShieldCheck,
  Sprout,
  UserCheck,
} from "lucide-react";
import type { FarmerProfile, LanguageCode } from "../types";
import { LANGUAGE_LABELS, UI_TRANSLATIONS } from "../i18n/translations";

interface LoginPageProps {
  activeLang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  defaultProfile: FarmerProfile;
  statesDistricts: Record<string, string[]>;
  onLoginSuccess: (profile: FarmerProfile, identifier: string, authToken?: string) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateContactInput(raw: string): { valid: boolean; normalized: string; kind: "email" | "phone" | "invalid" } {
  const cleaned = raw.trim();
  if (!cleaned) return { valid: false, normalized: "", kind: "invalid" };
  if (cleaned.includes("@")) {
    const lower = cleaned.toLowerCase();
    return EMAIL_RE.test(lower)
      ? { valid: true, normalized: lower, kind: "email" }
      : { valid: false, normalized: lower, kind: "invalid" };
  }
  let digits = cleaned.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits.length === 10
    ? { valid: true, normalized: digits, kind: "phone" }
    : { valid: false, normalized: digits, kind: "invalid" };
}

export function LoginPage({
  activeLang,
  onChangeLang,
  defaultProfile,
  statesDistricts,
  onLoginSuccess,
}: LoginPageProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const stateList = Object.keys(statesDistricts);

  const [mode, setMode] = useState<"signin" | "register" | "forgot">("signin");
  const [signInMethod, setSignInMethod] = useState<"pin" | "otp">("pin");
  const [identifier, setIdentifier] = useState("9876543210");
  const [pin, setPin] = useState("1234");
  const [showPin, setShowPin] = useState(false);
  const [fullName, setFullName] = useState(defaultProfile.name || "Ramesh Kumar");
  const [state, setState] = useState(defaultProfile.state || "Andhra Pradesh");
  const [district, setDistrict] = useState(defaultProfile.district || "Guntur");
  const [primaryCrop, setPrimaryCrop] = useState(defaultProfile.primaryCrop || "Paddy & Chilli");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Number-bound OTP state (shared cleanly across Mobile OTP Sign In, Register verify, and Forgot Password)
  const [forgotContact, setForgotContact] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [verifiedTarget, setVerifiedTarget] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formattedTarget, setFormattedTarget] = useState("");
  const [maskedTarget, setMaskedTarget] = useState("");
  const [deliveryMode, setDeliveryMode] = useState("");
  const [previewOtp, setPreviewOtp] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const districts = statesDistricts[state] || ["Guntur"];
  const parsedContact = validateContactInput(identifier);
  const parsedForgotContact = validateContactInput(forgotContact);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  function clearOtpFlowState() {
    setOtpSent(false);
    setOtpCode("");
    setVerificationToken("");
    setVerifiedTarget("");
    setFormattedTarget("");
    setMaskedTarget("");
    setDeliveryMode("");
    setPreviewOtp("");
    setResendCooldown(0);
  }

  function openForgotPassword() {
    setMode("forgot");
    setErrorMsg("");
    setSuccessMsg("");
    clearOtpFlowState();
    setNewPassword("");
    setConfirmPassword("");
    setForgotContact(identifier.trim());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const contact = validateContactInput(identifier);
    const cleanPin = pin.trim();
    if (!contact.valid || cleanPin.length < 4) {
      setErrorMsg(ui.auth.invalidError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        const created: FarmerProfile = {
          ...defaultProfile,
          name: fullName.trim() || defaultProfile.name,
          state,
          district,
          primaryCrop: primaryCrop.trim() || defaultProfile.primaryCrop,
          preferredLang: activeLang,
        };
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: contact.normalized,
            password: cleanPin,
            verificationToken: verificationToken || undefined,
            profile: created,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setErrorMsg(data.error || ui.auth.invalidError);
          return;
        }
        onLoginSuccess(created, data.identifier || contact.normalized, data.authToken);
      } else {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: contact.normalized,
            password: cleanPin,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setErrorMsg(data.error || ui.auth.invalidError);
          return;
        }
        const serverProfile =
          data.profile && typeof data.profile === "object" && Object.keys(data.profile).length > 0
            ? { ...defaultProfile, ...data.profile, preferredLang: activeLang }
            : { ...defaultProfile, preferredLang: activeLang };
        onLoginSuccess(serverProfile, data.identifier || contact.normalized, data.authToken);
      }
    } catch {
      setErrorMsg("Unable to reach authentication service. Verify the server is running on port 3000.");
    } finally {
      setSubmitting(false);
    }
  }

  async function requestOtpForContact(
    rawContact: string,
    purpose: "reset" | "login" | "register",
    requirePhone: boolean
  ) {
    setErrorMsg("");
    setSuccessMsg("");

    const contact = validateContactInput(rawContact);
    if (!contact.valid || (requirePhone && contact.kind !== "phone")) {
      setErrorMsg(
        requirePhone
          ? "Enter a valid 10-digit mobile number (e.g., 9876543210)."
          : ui.auth.invalidError
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: contact.normalized,
          purpose,
          requirePhone,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send OTP for this number.");
        return;
      }
      setOtpSent(true);
      setOtpCode("");
      setVerificationToken("");
      setVerifiedTarget("");
      setFormattedTarget(data.formattedTarget || (contact.kind === "phone" ? `+91 ${contact.normalized}` : contact.normalized));
      setMaskedTarget(data.maskedTarget || contact.normalized);
      setDeliveryMode(data.deliveryMode || "sandbox_preview");
      setPreviewOtp(data.previewOtp || "");
      setResendCooldown(Number(data.cooldownSeconds || 30));
    } catch {
      setErrorMsg("Unable to reach OTP service. Verify the server is running on port 3000.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtpStep(
    rawContact: string,
    purpose: "reset" | "login" | "register",
    requirePhone: boolean
  ) {
    setErrorMsg("");
    setSuccessMsg("");

    const contact = validateContactInput(rawContact);
    const cleanOtp = otpCode.replace(/\D/g, "");
    if (!contact.valid || (requirePhone && contact.kind !== "phone")) {
      setErrorMsg("Enter a valid 10-digit mobile number.");
      return;
    }
    if (cleanOtp.length !== 6) {
      setErrorMsg("Enter the 6-digit OTP sent for this number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: contact.normalized,
          otp: cleanOtp,
          purpose,
          requirePhone,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "OTP verification failed for this number.");
        return;
      }

      if (purpose === "login") {
        const serverProfile =
          data.profile && typeof data.profile === "object" && Object.keys(data.profile).length > 0
            ? { ...defaultProfile, ...data.profile, preferredLang: activeLang }
            : { ...defaultProfile, preferredLang: activeLang };
        onLoginSuccess(serverProfile, data.identifier || contact.normalized, data.authToken);
        return;
      }

      setVerificationToken(data.verificationToken || "");
      setVerifiedTarget(data.formattedTarget || (contact.kind === "phone" ? `+91 ${contact.normalized}` : contact.normalized));
      setPreviewOtp("");
      setOtpSent(purpose === "reset");
      if (purpose === "register") {
        setOtpSent(false);
        setOtpCode("");
      }
      setSuccessMsg(data.message || `OTP verified for ${data.formattedTarget || contact.normalized}.`);
    } catch {
      setErrorMsg("Unable to verify OTP. Verify the server is running on port 3000.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    await requestOtpForContact(forgotContact, "reset", false);
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const contact = validateContactInput(forgotContact);
    if (!contact.valid || !verificationToken) {
      setErrorMsg("Verify the OTP for this number first.");
      return;
    }
    if (newPassword.trim().length < 4) {
      setErrorMsg(ui.auth.invalidError);
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setErrorMsg(ui.auth.passwordMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: contact.normalized,
          verificationToken,
          newPassword: newPassword.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to update password.");
        return;
      }
      setIdentifier(contact.normalized);
      setPin("");
      setMode("signin");
      setSignInMethod("pin");
      clearOtpFlowState();
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMsg(ui.auth.resetSuccess);
    } catch {
      setErrorMsg("Unable to reach password reset service. Verify the server is running on port 3000.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoSignIn() {
    onLoginSuccess(
      {
        ...defaultProfile,
        preferredLang: activeLang,
      },
      "demo-farmer"
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Clean minimal header with language selector */}
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Sprout className="h-5 w-5 text-emerald-700" />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              {ui.brandName}
            </span>
          </div>

          <select
            aria-label="Select UI language"
            value={activeLang}
            onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
          >
            {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_LABELS[code].short} · {LANGUAGE_LABELS[code].native}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Main 2-column centered layout */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* Left Agronomic Overview Panel */}
          <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-7 lg:col-span-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-emerald-800">{ui.brandSubtitle}</p>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {ui.dashboard.heading}
                </h1>
                <p className="text-sm leading-relaxed text-slate-600">{ui.dashboard.subheading}</p>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <img
                  src="/src/assets/images/leaf_healthy_crop_1796131213743.jpg"
                  alt="Healthy crop foliage specimen"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div>
                  <p className="font-semibold text-slate-900">6 Indian Languages</p>
                  <p className="mt-0.5">English, తెలుగు, ಕನ್ನಡ, हिन्दी, മലയാളം, தமிழ்</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">CIBRC & Soil Health Card</p>
                  <p className="mt-0.5">Disease scan, 4-tier IPM, NPK dosing & schemes</p>
                </div>
              </div>
            </div>

            <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
              {ui.auth.localNotice}
            </p>
          </section>

          {/* Right Auth Form Card */}
          <section className="flex flex-col justify-center rounded-xl border border-slate-200 bg-white p-7 lg:col-span-6">
            {mode !== "forgot" && (
              <div className="mb-6 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setErrorMsg("");
                    setSuccessMsg("");
                    clearOtpFlowState();
                  }}
                  className={`flex-1 h-9 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    mode === "signin" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {ui.auth.signInTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setErrorMsg("");
                    setSuccessMsg("");
                    clearOtpFlowState();
                  }}
                  className={`flex-1 h-9 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    mode === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {ui.auth.registerTab}
                </button>
              </div>
            )}

            <div className="mb-5">
              {mode === "forgot" && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setErrorMsg("");
                    setSuccessMsg("");
                    clearOtpFlowState();
                  }}
                  className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{ui.auth.backToSignIn}</span>
                </button>
              )}
              <h2 className="text-xl font-bold text-slate-900">
                {mode === "signin"
                  ? ui.auth.signInTitle
                  : mode === "register"
                  ? ui.auth.registerTitle
                  : ui.auth.forgotTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {mode === "signin"
                  ? ui.auth.signInSubtitle
                  : mode === "register"
                  ? ui.auth.registerSubtitle
                  : ui.auth.forgotSubtitle}
              </p>
            </div>

            {successMsg && (
              <div className="mb-4 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {mode === "forgot" ? (
              <div className="space-y-4">
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-medium text-slate-700">
                          {ui.auth.phoneOrId}
                        </label>
                        {parsedForgotContact.valid && (
                          <span className="font-mono-num text-[11px] font-medium text-emerald-700">
                            {parsedForgotContact.kind === "phone"
                              ? `SMS OTP · +91 ${parsedForgotContact.normalized}`
                              : "Email OTP"}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        {forgotContact.includes("@") ? (
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        ) : (
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        )}
                        <input
                          type="text"
                          value={forgotContact}
                          onChange={(e) => {
                            setForgotContact(e.target.value);
                            clearOtpFlowState();
                          }}
                          placeholder="9876543210 or farmer@example.com"
                          className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                          required
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <span>{submitting ? ui.common.loading : ui.auth.sendOtpButton}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                ) : !verificationToken ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleVerifyOtpStep(forgotContact, "reset", false);
                    }}
                    className="space-y-4"
                  >
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          OTP for <span className="font-mono-num">{formattedTarget || maskedTarget}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => clearOtpFlowState()}
                          className="text-emerald-700 font-semibold hover:underline"
                        >
                          Change
                        </button>
                      </div>
                      <p className="text-slate-600">
                        {deliveryMode === "sandbox_preview"
                          ? `OTP generated for ${formattedTarget || maskedTarget}.`
                          : `Delivered via ${deliveryMode.replace("_", " ").toUpperCase()} to ${maskedTarget}. Valid for 10 minutes.`}
                      </p>
                      {previewOtp && (
                        <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2">
                          <span className="text-slate-700">
                            OTP: <strong className="font-mono-num text-emerald-800 text-sm tracking-wider">{previewOtp}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => setOtpCode(previewOtp)}
                            className="rounded border border-emerald-700 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                          >
                            Fill OTP
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-medium text-slate-700">
                          {ui.auth.otpLabel}
                        </label>
                        <button
                          type="button"
                          disabled={resendCooldown > 0 || submitting}
                          onClick={() => void handleSendOtp()}
                          className="text-[11px] font-semibold text-emerald-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                        >
                          {resendCooldown > 0
                            ? `${ui.auth.resendOtpButton} (${resendCooldown}s)`
                            : ui.auth.resendOtpButton}
                        </button>
                      </div>
                      <div className="relative">
                        <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="6-digit OTP"
                          className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 font-mono-num text-sm tracking-widest text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                          required
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting || otpCode.length !== 6}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <span>{submitting ? ui.common.loading : ui.auth.verifyOtpButton}</span>
                      <ShieldCheck className="h-4 w-4" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                        <span className="font-mono-num">{verifiedTarget || formattedTarget}</span>
                        <span>({ui.auth.numberVerified})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => clearOtpFlowState()}
                        className="text-emerald-800 font-semibold hover:underline"
                      >
                        Change
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        {ui.auth.newPinLabel}
                      </label>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showPin ? "text" : "password"}
                          maxLength={64}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimum 4 characters or PIN"
                          className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-10 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPin((v) => !v)}
                          aria-label={showPin ? "Hide password" : "Show password"}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                          {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        {ui.auth.confirmPinLabel}
                      </label>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showPin ? "text" : "password"}
                          maxLength={64}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter new password / PIN"
                          className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                          required
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <span>{submitting ? ui.common.loading : ui.auth.resetPasswordButton}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            ) : mode === "signin" && signInMethod === "otp" ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-700">
                      {ui.auth.mobileNumberOnly}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setSignInMethod("pin");
                        setErrorMsg("");
                        clearOtpFlowState();
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      {ui.auth.signInWithPin}
                    </button>
                  </div>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono-num text-xs font-semibold text-slate-500">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        clearOtpFlowState();
                      }}
                      placeholder="9876543210"
                      className="h-10 w-full rounded-lg border border-slate-300 pl-11 pr-3 font-mono-num text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                      required
                    />
                  </div>
                </div>

                {!otpSent ? (
                  <>
                    {errorMsg && (
                      <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {errorMsg}
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void requestOtpForContact(identifier, "login", true)}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <span>{submitting ? ui.common.loading : ui.auth.sendOtpButton}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleVerifyOtpStep(identifier, "login", true);
                    }}
                    className="space-y-4"
                  >
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          OTP for <span className="font-mono-num">{formattedTarget || maskedTarget}</span>
                        </span>
                        <button
                          type="button"
                          disabled={resendCooldown > 0 || submitting}
                          onClick={() => void requestOtpForContact(identifier, "login", true)}
                          className="text-[11px] font-semibold text-emerald-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                        >
                          {resendCooldown > 0
                            ? `${ui.auth.resendOtpButton} (${resendCooldown}s)`
                            : ui.auth.resendOtpButton}
                        </button>
                      </div>
                      <p className="text-slate-600">
                        {deliveryMode === "sandbox_preview"
                          ? `OTP generated for ${formattedTarget || maskedTarget}.`
                          : `Delivered via ${deliveryMode.replace("_", " ").toUpperCase()} to ${maskedTarget}. Valid for 10 minutes.`}
                      </p>
                      {previewOtp && (
                        <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2">
                          <span className="text-slate-700">
                            OTP: <strong className="font-mono-num text-emerald-800 text-sm tracking-wider">{previewOtp}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => setOtpCode(previewOtp)}
                            className="rounded border border-emerald-700 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                          >
                            Fill OTP
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        {ui.auth.otpLabel}
                      </label>
                      <div className="relative">
                        <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="6-digit OTP"
                          className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 font-mono-num text-sm tracking-widest text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                          required
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting || otpCode.length !== 6}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <span>{submitting ? ui.common.loading : ui.auth.verifyAndSignIn}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={handleDemoSignIn}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <Leaf className="h-4 w-4 text-emerald-700" />
                  <span>{ui.auth.demoButton}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      {ui.auth.fullName}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                      required
                    />
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-700">
                      {ui.auth.phoneOrId}
                    </label>
                    <div className="flex items-center gap-2">
                      {parsedContact.valid && (
                        <span className="font-mono-num text-[11px] text-emerald-700">
                          {parsedContact.kind === "email"
                            ? "Email"
                            : verificationToken
                            ? `+91 ${parsedContact.normalized} · ${ui.auth.numberVerified}`
                            : `+91 ${parsedContact.normalized}`}
                        </span>
                      )}
                      {mode === "register" && parsedContact.valid && parsedContact.kind === "phone" && !verificationToken && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void requestOtpForContact(identifier, "register", true)}
                          className="text-[11px] font-semibold text-emerald-700 hover:underline"
                        >
                          {otpSent ? ui.auth.resendOtpButton : "Verify Number"}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="relative">
                    {identifier.includes("@") ? (
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    ) : (
                      <UserCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    )}
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        clearOtpFlowState();
                      }}
                      placeholder="9876543210 or farmer@example.com"
                      className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                      required
                    />
                  </div>

                  {mode === "register" && otpSent && !verificationToken && (
                    <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          OTP for <span className="font-mono-num">{formattedTarget || maskedTarget}</span>
                        </span>
                        {previewOtp && (
                          <button
                            type="button"
                            onClick={() => setOtpCode(previewOtp)}
                            className="rounded border border-emerald-700 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                          >
                            OTP: {previewOtp} (Fill)
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="6-digit OTP"
                          className="h-9 flex-1 rounded-md border border-slate-300 bg-white px-3 font-mono-num text-sm tracking-widest text-slate-900 focus:border-emerald-700 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={submitting || otpCode.length !== 6}
                          onClick={() => void handleVerifyOtpStep(identifier, "register", true)}
                          className="h-9 rounded-md bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                        >
                          {ui.auth.verifyOtpButton}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-700">
                      {ui.auth.pinLabel}
                    </label>
                    {mode === "signin" && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSignInMethod("otp");
                            setErrorMsg("");
                            setSuccessMsg("");
                            clearOtpFlowState();
                          }}
                          className="text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          {ui.auth.signInWithOtp}
                        </button>
                        <button
                          type="button"
                          onClick={openForgotPassword}
                          className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                        >
                          {ui.auth.forgotPassword}
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPin ? "text" : "password"}
                      maxLength={64}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="••••"
                      className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-10 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((v) => !v)}
                      aria-label={showPin ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {mode === "register" && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        {ui.common.state}
                      </label>
                      <select
                        value={state}
                        onChange={(e) => {
                          const nextState = e.target.value;
                          setState(nextState);
                          setDistrict((statesDistricts[nextState] || ["Guntur"])[0]);
                        }}
                        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                      >
                        {stateList.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        {ui.common.district}
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                      >
                        {districts.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        {ui.records.primaryCrop}
                      </label>
                      <input
                        type="text"
                        value={primaryCrop}
                        onChange={(e) => setPrimaryCrop(e.target.value)}
                        className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {errorMsg}
                  </p>
                )}

                <div className="space-y-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                  >
                    <span>
                      {submitting
                        ? ui.common.loading
                        : mode === "signin"
                        ? ui.auth.signInButton
                        : ui.auth.createAccountButton}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleDemoSignIn}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Leaf className="h-4 w-4 text-emerald-700" />
                    <span>{ui.auth.demoButton}</span>
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
