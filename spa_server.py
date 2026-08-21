"""
spa_server.py
-------------
خادم خفيف وسريع للواجهة الأمامية في بيئة الإنتاج مع دعم Single Page Application (SPA).
يعمل بدون الحاجة لـ Node.js على الخادم ويوفر توجيه React Router بسلاسة على المنفذ 9011.
"""

import http.server
import socketserver
import os
import sys
from pathlib import Path

PORT = int(os.getenv("FRONTEND_PORT", 9011))
DIST_DIR = os.getenv("FRONTEND_DIR", str(Path(__file__).resolve().parent / "frontend" / "dist"))


class SPARequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST_DIR, **kwargs)

    def do_GET(self):
        # التحقق من وجود الملف الثابت المطلوب
        file_path = self.translate_path(self.path)
        if not os.path.exists(file_path) or os.path.isdir(file_path):
            # توجيه كافة مسارات الـ React Router إلى index.html
            self.path = "/index.html"
        return super().do_GET()

    def end_headers(self):
        # تمكين CORS والتخزين المؤقت للأصول الثابتة
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()


def run_spa_server():
    if not os.path.exists(DIST_DIR):
        print(f"❌ Error: Frontend dist directory not found at: {DIST_DIR}")
        sys.exit(1)

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("0.0.0.0", PORT), SPARequestHandler) as httpd:
        print(f"================================================================")
        print(f"🌐 EcoMed Frontend SPA server listening on http://0.0.0.0:{PORT}")
        print(f"📁 Serving static assets from: {DIST_DIR}")
        print(f"================================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Frontend server stopping cleanly.")


if __name__ == "__main__":
    run_spa_server()
