#!/usr/bin/env python3
"""Generate only the exercise narration files via iFLYTEK Super Smart TTS (UTS).
No secrets are stored in the website, printed, or included in the asset manifest.
Official documentation: https://www.xfyun.cn/doc/spark/super%20smart-tts.html
"""
import argparse
import base64
import getpass
import hashlib
import hmac
import json
import os
import re
import sys
from email.utils import formatdate
from pathlib import Path
from urllib.parse import urlencode, urlsplit

ROOT = Path(__file__).resolve().parents[1]
CONFIG = Path(os.environ.get("HOME_FITNESS_XFYUN_CONFIG", str(Path.home() / ".config/home-fitness-guide/xfyun.json"))).expanduser()
ASSETS = ROOT / "assets" / "voice"
STATE = ASSETS / "manifest.json"
MANIFEST = ROOT / "voice-assets.js"
ENDPOINT = "wss://cbm01.cn-huabei-1.xf-yun.com/v1/private/mcd9m97e6"
DEFAULT_VOICE = "x6_lingxiaoxuan_pro"
DEFAULT_SPEED = 45
KEYS = ("sit", "bridge", "wall", "curl", "calf", "hip", "knee", "row", "press", "hamCurl", "heelSlide", "balance")


class APIError(Exception):
    def __init__(self, code):
        self.code = code


def read_scripts():
    text = (ROOT / "voice.js").read_text(encoding="utf-8")
    match = re.search(r"Object\.freeze\((\{.*\})\);", text, re.S)
    if not match:
        raise ValueError("voice.js 的格式不正确")
    scripts = json.loads(match.group(1))
    if set(scripts) != set(KEYS) or any(not isinstance(v, str) or not v.strip() for v in scripts.values()):
        raise ValueError(f"口播稿必须覆盖全部 {len(KEYS)} 个动作")
    return scripts


def configure():
    if CONFIG.resolve().is_relative_to(ROOT.resolve()):
        raise ValueError("凭证文件必须在网页工程之外")
    print("讯飞超拟人语音合成配置（输入的密钥不会显示，也不会保存在网页工程中）。")
    app_id = input("APPID: ").strip()
    mode = input("鉴权方式 [1: APIPassword / 2: APIKey+APISecret，默认 2]: ").strip() or "2"
    if mode not in {"1", "2"} or not app_id:
        raise ValueError("请输入有效 APPID 和鉴权方式")
    cfg = {"app_id": app_id}
    if mode == "1":
        cfg["api_password"] = getpass.getpass("APIPassword: ").strip()
        if not cfg["api_password"]:
            raise ValueError("APIPassword 不能为空")
    else:
        cfg["api_key"] = getpass.getpass("APIKey: ").strip()
        cfg["api_secret"] = getpass.getpass("APISecret: ").strip()
        if not all(cfg[k] for k in ("api_key", "api_secret")):
            raise ValueError("APIKey 和 APISecret 不能为空")
    cfg["voice"] = input(f"已授权发音人 ID [默认 {DEFAULT_VOICE}，聆小璇]: ").strip() or DEFAULT_VOICE
    CONFIG.parent.mkdir(parents=True, exist_ok=True)
    # O_EXCL avoids creating even a briefly world-readable credential file.
    tmp = CONFIG.with_name(CONFIG.name + ".tmp")
    fd = os.open(tmp, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=2)
        os.replace(tmp, CONFIG)
    finally:
        if tmp.exists():
            tmp.unlink()
    print("配置已保存（仅当前系统用户可读）。")


def load_config():
    cfg = json.loads(CONFIG.read_text(encoding="utf-8")) if CONFIG.is_file() else {}
    for env, field in (("XFYUN_APPID", "app_id"), ("XFYUN_API_KEY", "api_key"),
                       ("XFYUN_API_SECRET", "api_secret"), ("XFYUN_API_PASSWORD", "api_password"),
                       ("XFYUN_VOICE", "voice")):
        if os.environ.get(env):
            cfg[field] = os.environ[env]
    if not cfg.get("app_id") or not (cfg.get("api_password") or (cfg.get("api_key") and cfg.get("api_secret"))):
        raise ValueError("缺少讯飞凭证：请先执行 --configure，或设置对应环境变量")
    return cfg


def auth(cfg):
    if cfg.get("api_password"):
        return ENDPOINT, ["x-api-key: " + cfg["api_password"]]
    parts = urlsplit(ENDPOINT)
    date = formatdate(usegmt=True)
    origin = f"host: {parts.netloc}\ndate: {date}\nGET {parts.path} HTTP/1.1"
    signature = base64.b64encode(hmac.new(cfg["api_secret"].encode(), origin.encode(), hashlib.sha256).digest()).decode()
    authorization = f'api_key="{cfg["api_key"]}", algorithm="hmac-sha256", headers="host date request-line", signature="{signature}"'
    url = ENDPOINT + "?" + urlencode({"authorization": base64.b64encode(authorization.encode()).decode(), "date": date, "host": parts.netloc})
    return url, []


def payload(app_id, script, voice, speed):
    return {
        "header": {"app_id": app_id, "status": 2},
        "parameter": {
            # Do not use model paraphrasing or add filler words to the exercise instructions.
            "oral": ({"oral_level": "low", "spark_assist": 0, "remain": 1} if voice.startswith("x4_") else {}),
            "tts": {
                "vcn": voice, "speed": speed, "volume": 55, "pitch": 50,
                "bgs": 0, "reg": 0, "rdn": 0, "rhy": 0,
                "audio": {"encoding": "lame", "sample_rate": 24000, "channels": 1, "bit_depth": 16, "frame_size": 0}
            }
        },
        "payload": {"text": {"encoding": "utf8", "compress": "raw", "format": "plain",
                             "status": 2, "seq": 0, "text": base64.b64encode(script.encode("utf-8")).decode()}}
    }


def collect_audio(ws):
    chunks = []
    total = 0
    while True:
        message = ws.recv()
        if not message:
            raise ValueError("连接在音频合成完成前关闭")
        response = json.loads(message)
        header = response.get("header", {})
        code = header.get("code", response.get("code", 0))
        if code != 0:
            raise APIError(code)
        audio = response.get("payload", {}).get("audio", {})
        if audio.get("audio"):
            chunk = base64.b64decode(audio["audio"], validate=True)
            total += len(chunk)
            if total > 12 * 1024 * 1024:
                raise ValueError("音频返回异常过大")
            chunks.append(chunk)
        if audio.get("status") == 2 or header.get("status") == 2:
            break
    data = b"".join(chunks)
    if not valid_mp3(data):
        raise ValueError("返回内容不是有效的非空 MP3")
    return data


def valid_mp3(data):
    return len(data) > 1024 and (data.startswith(b"ID3") or (data[0] == 0xff and data[1] & 0xe0 == 0xe0))


def synthesize(cfg, script, voice, speed):
    import websocket
    url, headers = auth(cfg)
    ws = websocket.create_connection(url, header=headers, timeout=45, enable_multithread=False)
    try:
        ws.send(json.dumps(payload(cfg["app_id"], script, voice, speed), ensure_ascii=False))
        return collect_audio(ws)
    finally:
        ws.close()


def fingerprint(script, voice, speed):
    return hashlib.sha256(json.dumps([script, voice, speed, "uts-mp3-24k-v1"], ensure_ascii=False).encode()).hexdigest()


def write_manifest(state, scripts):
    assets = {}
    for key in KEYS:
        p = ASSETS / f"{key}.mp3"
        item = state.get(key, {})
        # Avoid playing a stale recording after the script is edited.
        if p.is_file() and item.get("text_sha256") == hashlib.sha256(scripts[key].encode()).hexdigest() and valid_mp3(p.read_bytes()):
            assets[key] = f"assets/voice/{key}.mp3"
    tmp = MANIFEST.with_suffix(".js.tmp")
    tmp.write_text("'use strict';\n// Generated by scripts/generate_voice.py; no secret data.\nconst HomeFitVoiceAssets = Object.freeze(" + json.dumps(assets, ensure_ascii=False, indent=2) + ");\n", encoding="utf-8")
    tmp.replace(MANIFEST)
    return assets


def main():
    parser = argparse.ArgumentParser(description="生成讯飞自然普通话配音（本地 MP3）")
    parser.add_argument("--configure", action="store_true", help="安全录入讯飞凭证，不在网页目录保存")
    parser.add_argument("--dry-run", action="store_true", help="检查口播文本及预计字符数，不发送请求")
    parser.add_argument("--only", choices=KEYS, help="仅合成一个动作，适合试听")
    parser.add_argument("--voice", help="使用已授权的发音人 ID")
    parser.add_argument("--speed", type=int, default=DEFAULT_SPEED, choices=range(0, 101), metavar="0–100")
    parser.add_argument("--force", action="store_true", help="重新合成已有同版本音频")
    args = parser.parse_args()
    scripts = read_scripts()
    keys = [args.only] if args.only else KEYS
    if args.configure:
        configure()
        return
    if args.dry_run:
        print("动作数:", len(keys), "预计文本字符:", sum(len(scripts[key]) for key in keys))
        for key in keys:
            print(key + ":", scripts[key])
        return
    cfg = load_config()
    voice = args.voice or cfg.get("voice") or DEFAULT_VOICE
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", voice):
        raise ValueError("发音人 ID 格式不正确")
    try:
        import websocket
        if not hasattr(websocket, "create_connection"):
            raise ImportError
    except ImportError:
        raise ValueError("缺少 websocket-client；可使用工程中的「生成中文配音.command」安装并运行")
    ASSETS.mkdir(parents=True, exist_ok=True)
    state = json.loads(STATE.read_text(encoding="utf-8")) if STATE.is_file() else {}
    for key in keys:
        text = scripts[key]
        fp = fingerprint(text, voice, args.speed)
        path = ASSETS / f"{key}.mp3"
        if not args.force and state.get(key, {}).get("fingerprint") == fp and path.is_file() and valid_mp3(path.read_bytes()):
            print(f"{key}: 已有音频，跳过")
            continue
        print(f"{key}: 正在合成…", flush=True)
        try:
            data = synthesize(cfg, text, voice, args.speed)
        except APIError as e:
            print(f"讯飞返回错误码 {e.code}。请检查服务开通、额度及发音人授权。", file=sys.stderr)
            write_manifest(state, scripts)
            return 1
        except Exception:
            print("合成失败，请检查网络与服务配置（不打印含签名的请求信息）。", file=sys.stderr)
            write_manifest(state, scripts)
            return 1
        tmp = path.with_suffix(".mp3.tmp")
        tmp.write_bytes(data)
        tmp.replace(path)
        state[key] = {"fingerprint": fp, "text_sha256": hashlib.sha256(text.encode()).hexdigest(), "voice": voice, "speed": args.speed}
        state_tmp = STATE.with_suffix(".json.tmp")
        state_tmp.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
        state_tmp.replace(STATE)
        write_manifest(state, scripts)
        print(f"{key}: 已保存 {len(data) / 1024:.1f} KB")
    assets = write_manifest(state, scripts)
    print(f"完成：{len(assets)}/{len(KEYS)} 个动作具备本地自然配音。刷新网页后生效。")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main() or 0)
    except (ValueError, OSError, KeyboardInterrupt) as e:
        # Local validation messages only; never print network URLs or request headers.
        print("操作未完成：" + (str(e) if isinstance(e, ValueError) else "已取消或本地文件不可用"), file=sys.stderr)
        sys.exit(1)
