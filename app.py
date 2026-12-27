#!/usr/bin/env python3
"""
Sakura New Year 2027 - Live Animated Wishing Web Server
Uses only Python's standard library (zero pip installs required).
Run: python app.py
"""

from __future__ import annotations

import datetime as dt
import functools
import http.server
import json
import os
import random
import socket
import socketserver
import sys
import threading
import urllib.parse
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
DATA_FILE = ROOT_DIR / "wishes.json"

POETIC_WISHES = [
    "May every falling petal carry away yesterday's worries, and every blooming branch welcome a year of radiant joy.",
    "Like sakura meeting the first breath of spring, may 2027 unfold softly with love, peace, and quiet miracles.",
    "Under this moonlit sky of glowing blossoms, wishing you endless health, warm laughter, and dreams in full bloom.",
    "May your new year be as gentle as a cherry blossom breeze, as bright as lanterns on water, and as bold as your highest hope.",
    "Here is to fresh roots, fearless growth, and a thousand beautiful moments blooming just for you in 2027.",
    "As winter gives way to blossoms, may kindness find your doorstep and happiness stay every single season.",
]

JAPANESE_BLESSINGS = [
    {"jp": "謹賀新年", "en": "Wishing you a joyful and prosperous New Year"},
    {"jp": "花開富貴", "en": "May blossoms open to abundance and grace"},
    {"jp": "萬事如意", "en": "May all your wishes bloom just as you hope"},
    {"jp": "光風霽月", "en": "Clear skies, gentle breeze, and a peaceful heart"},
]


def load_saved_wishes() -> list[dict]:
    if not DATA_FILE.exists():
        return []
    try:
        data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except (OSError, json.JSONDecodeError):
        return []


def save_wish(entry: dict) -> None:
    wishes = load_saved_wishes()
    wishes.insert(0, entry)
    wishes = wishes[:50]  # Keep most recent 50 wishes
    try:
        DATA_FILE.write_text(
            json.dumps(wishes, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
    except OSError:
        pass


class SakuraHandler(http.server.SimpleHTTPRequestHandler):
    """Serves static web assets and small JSON endpoints for New Year wishes."""

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".ico": "image/x-icon",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def _send_json(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)

        if parsed.path == "/api/wish":
            params = urllib.parse.parse_qs(parsed.query)
            recipient = (params.get("to", [""])[0] or "").strip()[:48]
            sender = (params.get("from", [""])[0] or "").strip()[:48]
            blessing = random.choice(JAPANESE_BLESSINGS)
            wish_text = random.choice(POETIC_WISHES)
            now = dt.datetime.now(dt.timezone.utc).astimezone()
            target_year = now.year + 1 if now.month >= 11 else now.year
            target_year = max(target_year, 2027)
            self._send_json(
                {
                    "year": target_year,
                    "to": recipient,
                    "from": sender,
                    "message": wish_text,
                    "blessing_jp": blessing["jp"],
                    "blessing_en": blessing["en"],
                    "all_wishes": POETIC_WISHES,
                    "server_time": now.isoformat(),
                    "recent_wishes": load_saved_wishes()[:8],
                }
            )
            return

        if parsed.path == "/api/wishes":
            self._send_json({"wishes": load_saved_wishes()[:20]})
            return

        if parsed.path == "/":
            self.path = "/index.html"

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != "/api/wishes":
            self._send_json({"error": "Not found"}, status=404)
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > 8192:
                self._send_json({"error": "Payload too large"}, status=413)
                return
            raw = self.rfile.read(length).decode("utf-8")
            payload = json.loads(raw)
        except (ValueError, json.JSONDecodeError):
            self._send_json({"error": "Invalid JSON"}, status=400)
            return

        to_name = str(payload.get("to", "")).strip()[:48]
        from_name = str(payload.get("from", "")).strip()[:48]
        message = str(payload.get("message", "")).strip()[:280]
        if not message:
            message = random.choice(POETIC_WISHES)

        entry = {
            "to": to_name,
            "from": from_name,
            "message": message,
            "created_at": dt.datetime.now().isoformat(timespec="seconds"),
        }
        save_wish(entry)
        self._send_json({"ok": True, "wish": entry}, status=201)

    def log_message(self, format: str, *args) -> None:
        # Keep terminal output clean and friendly
        path_info = args[0] if args else ""
        if "/api/" in str(path_info) or "GET / " in str(path_info):
            print(f"  🌸 {format % args}")


def find_open_port(preferred: int = 8000, tries: int = 20) -> int:
    for port in range(preferred, preferred + tries):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            if sock.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return 0


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main() -> None:
    os.chdir(ROOT_DIR)
    port_arg = int(os.environ.get("PORT", "8000"))
    no_browser = "--no-browser" in sys.argv
    port = find_open_port(port_arg)
    if port == 0:
        print("Could not find an available local port.")
        sys.exit(1)

    handler = functools.partial(SakuraHandler, directory=str(ROOT_DIR))
    with ReusableTCPServer(("127.0.0.1", port), handler) as httpd:
        url = f"http://127.0.0.1:{port}/"
        print("")
        print("  ╔══════════════════════════════════════════════════════╗")
        print("  ║    🌸  HAPPY NEW YEAR 2027 · SAKURA WISH WEB  🌸     ║")
        print("  ╠══════════════════════════════════════════════════════╣")
        print(f"  ║  Live URL : {url:<40} ║")
        print("  ║  Stop     : Press Ctrl + C                           ║")
        print("  ╚══════════════════════════════════════════════════════╝")
        print("")

        if not no_browser:
            threading.Timer(0.6, lambda: webbrowser.open(url)).start()

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n  Thank you for celebrating under the sakura tree. Happy New Year! 🌸\n")


if __name__ == "__main__":
    main()
