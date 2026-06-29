#!/usr/bin/env python3
"""Local dev server for Beacon Command Center.

Serves command-center.html on http://localhost:8765 and exposes
GET /api/state  → reads command-center.json
POST /api/state → writes command-center.json

This lets the browser round-trip JSON automatically so /beacon terminal
writes are visible on page refresh with no manual Import step.

Usage: python3 serve.py
"""
import json
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

PORT = 8765
ROOT = Path(__file__).parent
STATE_FILE = ROOT / "command-center.json"
ALLOWED_ORIGIN = f"http://localhost:{PORT}"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(200)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if self.path == "/api/state":
            data = STATE_FILE.read_bytes() if STATE_FILE.exists() else b"{}"
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self._cors()
            self.end_headers()
            self.wfile.write(data)
        else:
            super().do_GET()

    def do_POST(self):
        if self.path == "/api/state":
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length)
            try:
                parsed = json.loads(body)
                STATE_FILE.write_text(json.dumps(parsed, indent=2), encoding="utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self._cors()
                self.end_headers()
                self.wfile.write(b'{"ok":true}')
            except (json.JSONDecodeError, OSError) as e:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(f'"error":"{e}"'.encode())
        else:
            self.send_response(404)
            self.end_headers()

    def log_message(self, fmt, *args):
        # only log writes so the terminal isn't noisy
        if args and ("POST" in str(args[0]) or "400" in str(args[1] if len(args) > 1 else "")):
            super().log_message(fmt, *args)


if __name__ == "__main__":
    os.chdir(ROOT)
    print(f"Beacon Command Center → http://localhost:{PORT}/command-center.html")
    print(f"State file: {STATE_FILE}")
    print("Ctrl-C to stop.\n")
    HTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
