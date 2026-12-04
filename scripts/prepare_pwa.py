#!/usr/bin/env python3
"""Build a content-versioned, repository-subpath-safe service worker."""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "scripts/sw.template.js"
FILES = [
    "index.html", "styles.css", "avatar.js", "muscles.js", "voice.js",
    "voice-assets.js", "app.js", "pwa.js", "manifest.webmanifest",
    "assets/icons/icon-192.png", "assets/icons/icon-512.png",
]
script = (ROOT / "voice-assets.js").read_text(encoding="utf-8")
match = re.search(r"Object\.freeze\((\{.*\})\);", script, re.S)
if not match:
    raise SystemExit("无法读取语音索引")
voice = json.loads(match.group(1))
for filename in sorted(set(voice.values())):
    if not re.fullmatch(r"assets/voice/[A-Za-z0-9_-]+\.mp3", filename):
        raise SystemExit("语音索引路径异常")
    FILES.append(filename)
digest = hashlib.sha256(TEMPLATE.read_bytes())
for filename in FILES:
    path = ROOT / filename
    if not path.is_file():
        raise SystemExit(f"缺少离线文件: {filename}")
    digest.update(filename.encode())
    digest.update(b"\0")
    digest.update(path.read_bytes())
version = digest.hexdigest()[:16]
source = TEMPLATE.read_text(encoding="utf-8").replace("__RELEASE__", version)
source = source.replace("__PRECACHE__", json.dumps(FILES, ensure_ascii=False, indent=2))
(ROOT / "sw.js").write_text(source, encoding="utf-8")
print(f"PWA 版本: {version} · {len(FILES)} 个本地离线文件（包括 {len(voice)} 段配音）")
