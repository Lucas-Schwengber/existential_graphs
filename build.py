#!/usr/bin/env python3
"""Bundle the app into one self-contained file, dist/index.html.

Inlines every local stylesheet (<link rel="stylesheet" href="...">) and script
(<script src="..."></script>) referenced by index.html.

Usage: python3 build.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def main():
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    def css(m):
        return "<style>\n" + (ROOT / m.group(1)).read_text(encoding="utf-8") + "\n</style>"

    def js(m):
        code = (ROOT / m.group(1)).read_text(encoding="utf-8").replace("</script", "<\\/script")
        return "<script>\n" + code + "\n</script>"

    html = re.sub(r'<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>', css, html)
    html = re.sub(r'<script[^>]*src="([^"]+)"[^>]*>\s*</script>', js, html)
    out = ROOT / "dist" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size / 1024:.0f} kB)")


if __name__ == "__main__":
    main()
