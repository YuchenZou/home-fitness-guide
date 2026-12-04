#!/bin/zsh
set -e
cd -- "$(dirname "$0")"
VENV="$HOME/.cache/home-fitness-voice/venv"
CONFIG="${HOME_FITNESS_XFYUN_CONFIG:-$HOME/.config/home-fitness-guide/xfyun.json}"
if [[ ! -f "$CONFIG" && -z "${XFYUN_APPID:-}" ]]; then
  python3 scripts/generate_voice.py --configure
fi
if [[ ! -x "$VENV/bin/python" ]]; then
  python3 -m venv "$VENV"
fi
if ! "$VENV/bin/python" -c 'import websocket; assert hasattr(websocket, "create_connection")' >/dev/null 2>&1; then
  "$VENV/bin/python" -m pip install 'websocket-client>=1.8,<2'
fi
"$VENV/bin/python" scripts/generate_voice.py "$@"
echo '刷新居家力量训练手册即可使用已生成的中文配音。'
