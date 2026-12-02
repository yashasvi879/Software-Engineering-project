"""Agrovision Python 3.11+ Standard Library Server (Dev Proxy + Prod Static + API).

Usage:
  python3 server.py           # Dev mode: launches Vite on internal port and proxies via port 3000
  python3 server.py --prod    # Prod mode: serves built dist/ + /api/* directly on port 3000
"""

from __future__ import annotations

import argparse
import errno
import http.client
import json
import mimetypes
import os
import shutil
import signal
import socket
import subprocess
import sys
import time
import traceback
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List

from python_app.auth_engine import (
    GatewayNotConfiguredError,
    login_farmer,
    register_farmer,
    reset_password_with_otp,
    send_forgot_password_otp,
    verify_otp,
)
from python_app.crop_engine import INDIAN_STATES_DISTRICTS, SOIL_TYPES, recommend_crops
from python_app.disease_engine import detect_disease
from python_app.pest_engine import detect_pest, list_pests
from python_app.scheme_engine import evaluate_schemes
from python_app.translation_engine import (
    SUPPORTED_LANGUAGES,
    get_phrase_bank_samples,
    has_gemini_api_key,
    synthesize_speech_with_gemini,
    transcribe_audio_with_gemini,
    translate_text,
)
from python_app.voice_engine import route_voice_command
from python_app.weather_engine import get_weather_radar

ROOT_DIR = Path(__file__).resolve().parent
DIST_DIR = ROOT_DIR / "dist"

# Ensure modern MIME types are always registered
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/javascript", ".mjs")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("image/jpeg", ".jpg")
mimetypes.add_type("image/png", ".png")
mimetypes.add_type("application/json", ".json")


def find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def wait_for_port(host: str, port: int, timeout_s: float = 20.0) -> bool:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with socket.create_connection((host, port), timeout=0.4):
                return True
        except OSError:
            time.sleep(0.15)
    return False


_DISCONNECT_ERRNOS = {
    errno.EPIPE,
    errno.ECONNRESET,
    errno.ECONNABORTED,
    errno.ENOTCONN,
    errno.ESHUTDOWN,
}


def _is_client_disconnect(exc: BaseException | None) -> bool:
    if exc is None:
        return False
    if isinstance(exc, (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)):
        return True
    if isinstance(exc, OSError) and getattr(exc, "errno", None) in _DISCONNECT_ERRNOS:
        return True
    return False


class AgrovisionHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    vite_port: int | None = None
    prod_mode: bool = False

    def log_message(self, format: str, *args: Any) -> None:
        # Clean concise server logging
        sys.stdout.write(f"[agrovision] {self.address_string()} - {format % args}\n")
        sys.stdout.flush()

    def _safe_write(self, data: bytes) -> bool:
        try:
            self.wfile.write(data)
            return True
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return False
            raise

    def _send_json(self, status: int, data: Dict[str, Any]) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        try:
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if self.command != "HEAD":
                self._safe_write(body)
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return
            raise

    def _send_text_safe(self, status: int, message: str, method: str = "GET") -> None:
        body = message.encode("utf-8")
        try:
            self.send_response(status)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Connection", "close")
            self.end_headers()
            self.close_connection = True
            if method != "HEAD":
                self._safe_write(body)
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return
            raise

    def _read_json_body(self) -> Dict[str, Any]:
        try:
            length = max(0, int(self.headers.get("Content-Length", "0") or 0))
        except ValueError:
            length = 0
        if length <= 0:
            return {}
        try:
            raw = self.rfile.read(length)
        except Exception as exc:
            if _is_client_disconnect(exc) or isinstance(exc, TimeoutError):
                self.close_connection = True
                return {}
            raise
        try:
            parsed = json.loads(raw.decode("utf-8"))
            return parsed if isinstance(parsed, dict) else {}
        except Exception:
            return {}

    def _handle_api_get(self, path: str, query: Dict[str, List[str]]) -> bool:
        try:
            if path == "/api/health":
                self._send_json(200, {"status": "ok", "mode": "prod" if self.prod_mode else "dev"})
                return True
            if path == "/api/meta":
                self._send_json(
                    200,
                    {
                        "languages": SUPPORTED_LANGUAGES,
                        "soilTypes": SOIL_TYPES,
                        "statesDistricts": INDIAN_STATES_DISTRICTS,
                        "pests": list_pests(),
                        "phraseSamples": get_phrase_bank_samples(),
                        "voiceCapabilities": {
                            "serverTranscribe": has_gemini_api_key(),
                            "serverTts": has_gemini_api_key(),
                        },
                    },
                )
                return True
            if path == "/api/weather":
                payload = {
                    "state": (query.get("state") or ["Andhra Pradesh"])[0],
                    "district": (query.get("district") or ["Guntur"])[0],
                    "lang": (query.get("lang") or ["en"])[0],
                }
                self._send_json(200, get_weather_radar(payload))
                return True
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return True
            self._send_json(500, {"error": f"API GET error: {exc}"})
            return True
        return False

    def _handle_api_post(self, path: str) -> bool:
        payload = self._read_json_body()
        try:
            if path == "/api/translate":
                text = str(payload.get("text") or "")
                target = str(payload.get("targetLang") or "en")
                source = str(payload.get("sourceLang") or "auto")
                self._send_json(200, translate_text(text, target_lang=target, source_lang=source))
                return True
            if path == "/api/disease-detect":
                self._send_json(200, detect_disease(payload))
                return True
            if path == "/api/pest-detect":
                self._send_json(200, detect_pest(payload))
                return True
            if path == "/api/crop-recommend":
                self._send_json(200, recommend_crops(payload))
                return True
            if path == "/api/scheme-advisory":
                self._send_json(200, evaluate_schemes(payload))
                return True
            if path == "/api/weather":
                self._send_json(200, get_weather_radar(payload))
                return True
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return True
            self._send_json(500, {"error": f"API error: {exc}"})
            return True
        if path == "/api/voice-translate":
            audio_b64 = str(payload.get("audioBase64") or "").strip()
            mime_type = str(payload.get("mimeType") or "audio/webm").strip()
            text = str(payload.get("text") or "").strip()
            source = str(payload.get("sourceLang") or "auto").strip()
            target = str(payload.get("targetLang") or "en").strip()
            try:
                transcript = text
                transcription_engine = "text_input"
                if audio_b64:
                    transcript = transcribe_audio_with_gemini(audio_b64, mime_type=mime_type, source_lang=source)
                    transcription_engine = "gemini_transcribe"
                    if not transcript:
                        self._send_json(422, {"error": "No clear speech was detected in the recording. Please speak closer to the microphone and try again."})
                        return True
                if not transcript:
                    self._send_json(400, {"error": "Provide spoken audio or text to translate."})
                    return True
                translated = translate_text(transcript, target_lang=target, source_lang=source)
                self._send_json(
                    200,
                    {
                        "transcript": transcript,
                        "translatedText": translated.get("translatedText", ""),
                        "sourceLang": translated.get("sourceLang", source),
                        "targetLang": translated.get("targetLang", target),
                        "engine": translated.get("engine", ""),
                        "transcriptionEngine": transcription_engine,
                    },
                )
            except PermissionError as exc:
                self._send_json(503, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": f"Unable to transcribe and translate voice recording: {exc}"})
            return True
        if path == "/api/tts":
            text = str(payload.get("text") or "").strip()
            lang = str(payload.get("lang") or "en").strip()
            speed = str(payload.get("speed") or "normal").strip()
            if not text:
                self._send_json(400, {"error": "Text is required for speech synthesis."})
                return True
            try:
                audio_b64 = synthesize_speech_with_gemini(text, lang=lang, speed=speed)
                self._send_json(200, {"audioBase64": audio_b64, "mimeType": "audio/wav", "engine": "gemini_tts"})
            except PermissionError as exc:
                self._send_json(503, {"error": str(exc), "fallback": "browser_tts"})
            except Exception as exc:
                self._send_json(500, {"error": f"Unable to synthesize speech: {exc}", "fallback": "browser_tts"})
            return True
        if path == "/api/voice-assistant":
            try:
                self._send_json(200, route_voice_command(payload))
            except PermissionError as exc:
                self._send_json(503, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return True
        if path == "/api/auth/register":
            try:
                self._send_json(200, register_farmer(payload))
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return True
        if path == "/api/auth/login":
            try:
                self._send_json(200, login_farmer(payload))
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
            except PermissionError as exc:
                self._send_json(401, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return True
        if path in ("/api/auth/forgot-password", "/api/auth/send-otp"):
            try:
                self._send_json(200, send_forgot_password_otp(payload))
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
            except LookupError as exc:
                self._send_json(429, {"error": str(exc)})
            except GatewayNotConfiguredError as exc:
                self._send_json(503, {"error": str(exc)})
            except Exception as exc:
                self._send_json(502, {"error": f"Unable to send OTP: {exc}"})
            return True
        if path == "/api/auth/verify-otp":
            try:
                self._send_json(200, verify_otp(payload))
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
            except PermissionError as exc:
                self._send_json(401, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return True
        if path == "/api/auth/reset-password":
            try:
                self._send_json(200, reset_password_with_otp(payload))
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
            except PermissionError as exc:
                self._send_json(401, {"error": str(exc)})
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return True
        return False

    def _serve_static(self, raw_path: str, method: str = "GET") -> None:
        clean_path = urllib.parse.unquote(raw_path.split("?", 1)[0]).lstrip("/")
        target = (DIST_DIR / clean_path).resolve()
        if not str(target).startswith(str(DIST_DIR.resolve())) or not target.is_file():
            target = DIST_DIR / "index.html"
        if not target.is_file():
            self._send_text_safe(404, "dist/index.html not found. Run 'npm run build' first.", method=method)
            return

        data = target.read_bytes()
        mime, _ = mimetypes.guess_type(str(target))
        try:
            self.send_response(200)
            self.send_header("Content-Type", mime or "application/octet-stream")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            if method != "HEAD":
                self._safe_write(data)
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return
            raise

    def _proxy_to_vite(self, method: str) -> None:
        if not self.vite_port:
            self._send_json(503, {"error": "Vite dev server is not running"})
            return

        # Vite HMR is disabled in preview; reject WebSocket upgrade probes cleanly
        # instead of letting http.client hang on a 101 Switching Protocols stream.
        if str(self.headers.get("Upgrade") or "").strip().lower() == "websocket":
            self.close_connection = True
            self._send_text_safe(426, "WebSocket upgrades are disabled on this dev proxy.", method=method)
            return

        try:
            length = max(0, int(self.headers.get("Content-Length", "0") or 0))
        except ValueError:
            length = 0

        body: bytes | None = None
        if length > 0:
            try:
                body = self.rfile.read(length)
            except Exception as exc:
                if _is_client_disconnect(exc) or isinstance(exc, TimeoutError):
                    self.close_connection = True
                    return
                raise

        fwd_headers: Dict[str, str] = {}
        for k, v in self.headers.items():
            lk = k.lower()
            if lk in ("host", "connection", "keep-alive", "transfer-encoding", "accept-encoding", "upgrade"):
                continue
            fwd_headers[k] = v
        fwd_headers["Host"] = f"127.0.0.1:{self.vite_port}"
        fwd_headers["Accept-Encoding"] = "identity"

        conn = http.client.HTTPConnection("127.0.0.1", self.vite_port, timeout=30)
        try:
            conn.request(method, self.path, body=body, headers=fwd_headers)
            resp = conn.getresponse()
            resp_body = resp.read()
        except Exception as exc:
            self.close_connection = True
            if _is_client_disconnect(exc):
                return
            self._send_text_safe(502, f"Vite proxy error: {exc}", method=method)
            return
        finally:
            try:
                conn.close()
            except Exception:
                pass

        try:
            self.send_response(resp.status)
            for hk, hv in resp.getheaders():
                lhk = hk.lower()
                if lhk in ("transfer-encoding", "connection", "content-length"):
                    continue
                self.send_header(hk, hv)
            self.send_header("Content-Length", str(len(resp_body)))
            self.end_headers()
            if method != "HEAD":
                self._safe_write(resp_body)
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return
            raise

    def do_OPTIONS(self) -> None:
        try:
            self.send_response(204)
            self.send_header("Allow", "GET, HEAD, POST, OPTIONS")
            self.send_header("Content-Length", "0")
            self.end_headers()
        except Exception as exc:
            if _is_client_disconnect(exc):
                self.close_connection = True
                return
            raise

    def do_GET(self) -> None:
        try:
            parsed = urllib.parse.urlparse(self.path)
            if parsed.path.startswith("/api/"):
                query = urllib.parse.parse_qs(parsed.query)
                if not self._handle_api_get(parsed.path, query):
                    self._send_json(404, {"error": f"Unknown API endpoint: {parsed.path}"})
                return
            if self.prod_mode:
                self._serve_static(parsed.path, method="GET")
            else:
                self._proxy_to_vite("GET")
        except Exception as exc:
            self.close_connection = True
            if _is_client_disconnect(exc):
                return
            self._send_json(500, {"error": f"Server error: {exc}"})

    def do_HEAD(self) -> None:
        try:
            parsed = urllib.parse.urlparse(self.path)
            if parsed.path.startswith("/api/"):
                query = urllib.parse.parse_qs(parsed.query)
                if not self._handle_api_get(parsed.path, query):
                    self._send_json(404, {"error": f"Unknown API endpoint: {parsed.path}"})
                return
            if self.prod_mode:
                self._serve_static(self.path, method="HEAD")
            else:
                self._proxy_to_vite("HEAD")
        except Exception as exc:
            self.close_connection = True
            if _is_client_disconnect(exc):
                return
            self._send_text_safe(500, f"Server error: {exc}", method="HEAD")

    def do_POST(self) -> None:
        try:
            parsed = urllib.parse.urlparse(self.path)
            if parsed.path.startswith("/api/"):
                if not self._handle_api_post(parsed.path):
                    self._send_json(404, {"error": f"Unknown API endpoint: {parsed.path}"})
                return
            if not self.prod_mode:
                self._proxy_to_vite("POST")
            else:
                self._send_json(405, {"error": "Method not allowed"})
        except Exception as exc:
            self.close_connection = True
            if _is_client_disconnect(exc):
                return
            self._send_json(500, {"error": f"Server error: {exc}"})


def _find_node_tool(name: str) -> str | None:
    """Locate node/npm/npx on PATH or in standard Windows/macOS/Linux install folders."""
    names = [f"{name}.cmd", f"{name}.exe", name] if os.name == "nt" else [name]
    for candidate in names:
        found = shutil.which(candidate)
        if found:
            return found

    search_dirs: List[Path] = []
    if os.name == "nt":
        for env_var, sub in [
            ("ProgramFiles", "nodejs"),
            ("ProgramFiles(x86)", "nodejs"),
            ("LOCALAPPDATA", "Programs/nodejs"),
            ("APPDATA", "npm"),
            ("ProgramData", "chocolatey/bin"),
        ]:
            base = os.environ.get(env_var)
            if base:
                search_dirs.append(Path(base) / sub)
        for env_var in ("NVM_SYMLINK", "NVM_HOME"):
            val = os.environ.get(env_var)
            if val:
                search_dirs.append(Path(val))
        search_dirs.append(Path.home() / "scoop" / "shims")
        search_dirs.append(Path.home() / "scoop" / "apps" / "nodejs" / "current")
    else:
        search_dirs.extend([
            Path("/usr/local/bin"),
            Path("/opt/homebrew/bin"),
            Path.home() / ".local" / "bin",
        ])
        nvm_versions = Path.home() / ".nvm" / "versions" / "node"
        if nvm_versions.is_dir():
            for ver_dir in sorted(nvm_versions.iterdir(), reverse=True):
                search_dirs.append(ver_dir / "bin")

    for directory in search_dirs:
        if not directory.is_dir():
            continue
        for candidate in names:
            exe = directory / candidate
            if exe.is_file():
                current_path = os.environ.get("PATH", "")
                if str(directory) not in current_path.split(os.pathsep):
                    os.environ["PATH"] = f"{directory}{os.pathsep}{current_path}"
                return str(exe)
    return None


def ensure_node_dependencies() -> None:
    vite_js = ROOT_DIR / "node_modules" / "vite" / "bin" / "vite.js"
    if vite_js.exists():
        return
    npm_cmd = _find_node_tool("npm")
    if not npm_cmd:
        raise FileNotFoundError("npm was not found on PATH or in standard Node.js install folders.")
    print("[agrovision] Installing frontend dependencies (npm install)...")
    sys.stdout.flush()
    subprocess.run([npm_cmd, "install"], cwd=str(ROOT_DIR), check=True)


def start_vite_dev(vite_port: int) -> subprocess.Popen[bytes]:
    ensure_node_dependencies()
    vite_js = ROOT_DIR / "node_modules" / "vite" / "bin" / "vite.js"
    node_cmd = _find_node_tool("node")
    local_vite = ROOT_DIR / "node_modules" / ".bin" / ("vite.cmd" if os.name == "nt" else "vite")

    if node_cmd and vite_js.exists():
        cmd = [node_cmd, str(vite_js), "--port", str(vite_port), "--host", "127.0.0.1", "--strictPort", "--bypass-lock"]
    elif local_vite.exists():
        cmd = [str(local_vite), "--port", str(vite_port), "--host", "127.0.0.1", "--strictPort", "--bypass-lock"]
    else:
        npx_cmd = _find_node_tool("npx") or "npx"
        cmd = [npx_cmd, "vite", "--port", str(vite_port), "--host", "127.0.0.1", "--strictPort", "--bypass-lock"]

    env = os.environ.copy()
    proc = subprocess.Popen(cmd, cwd=str(ROOT_DIR), env=env)
    if not wait_for_port("127.0.0.1", vite_port, timeout_s=25.0):
        print("[agrovision] Warning: Vite did not open port within 25s, continuing...", file=sys.stderr)
    return proc


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request: Any, client_address: Any) -> None:
        _, exc, _ = sys.exc_info()
        if _is_client_disconnect(exc) or isinstance(exc, (TimeoutError, socket.timeout)):
            return
        sys.stderr.write(f"[agrovision] Request error from {client_address}: {exc}\n")
        traceback.print_exc(file=sys.stderr)
        sys.stderr.flush()


def main() -> None:
    parser = argparse.ArgumentParser(description="Agrovision Python Server")
    parser.add_argument("--prod", action="store_true", help="Serve production dist/ build")
    parser.add_argument("--host", default="0.0.0.0", help="Bind host (default 0.0.0.0)")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "3000")), help="HTTP port (default 3000)")
    args, _unknown = parser.parse_known_args()

    server = ReusableThreadingHTTPServer((args.host, args.port), AgrovisionHandler)
    browser_host = "localhost" if args.host in ("0.0.0.0", "::", "") else args.host

    vite_proc: subprocess.Popen[bytes] | None = None
    if args.prod:
        AgrovisionHandler.prod_mode = True
        AgrovisionHandler.vite_port = None
        print(f"[agrovision] Starting production server on http://{args.host}:{args.port}")
        print(f"[agrovision] Open in browser: http://{browser_host}:{args.port}")
    else:
        vite_port = find_free_port()
        AgrovisionHandler.prod_mode = False
        AgrovisionHandler.vite_port = vite_port
        print(f"[agrovision] Launching Vite dev server on internal port {vite_port}...")
        sys.stdout.flush()
        try:
            vite_proc = start_vite_dev(vite_port)
            print(f"[agrovision] Agrovision dev server ready on http://{args.host}:{args.port}")
            print(f"[agrovision] Open in browser: http://{browser_host}:{args.port}")
        except FileNotFoundError:
            if (DIST_DIR / "index.html").is_file():
                AgrovisionHandler.prod_mode = True
                AgrovisionHandler.vite_port = None
                print("[agrovision] Node.js/npm not found; serving built dist/ directly.")
                print(f"[agrovision] Open in browser: http://{browser_host}:{args.port}")
            else:
                print(
                    "\n[agrovision] Node.js 18+ (npm) was not found on this machine.\n"
                    "  1. Install Node.js LTS from https://nodejs.org/\n"
                    "  2. Close and reopen your terminal / VS Code so PATH refreshes.\n"
                    "  3. Run: python server.py\n",
                    file=sys.stderr,
                )
                sys.exit(1)
    sys.stdout.flush()

    def shutdown_handler(signum: int, frame: Any) -> None:
        print("\n[agrovision] Shutting down server...")
        if vite_proc and vite_proc.poll() is None:
            vite_proc.terminate()
            try:
                vite_proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                vite_proc.kill()
        sys.exit(0)

    signal.signal(signal.SIGINT, shutdown_handler)
    signal.signal(signal.SIGTERM, shutdown_handler)

    try:
        server.serve_forever()
    finally:
        if vite_proc and vite_proc.poll() is None:
            vite_proc.terminate()


if __name__ == "__main__":
    main()
