#!/usr/bin/env bash
set -euo pipefail

UUID="dock-dodger@shovelcheco2.github.io"
RAW="https://raw.githubusercontent.com/shovelcheco2/dock-dodger/main"
FILES=(extension.js metadata.json)
DEST="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$UUID"

set_enabled() {
  local list
  list="$(python3 - "$1" "$UUID" "$(gsettings get org.gnome.shell enabled-extensions)" <<'PY'
import ast, sys
mode, uuid, cur = sys.argv[1], sys.argv[2], sys.argv[3].removeprefix("@as ")
print([u for u in ast.literal_eval(cur) if u != uuid] + ([uuid] if mode == "on" else []))
PY
)"
  gsettings set org.gnome.shell enabled-extensions "$list"
}

if [[ "${1:-}" == "--remover" ]]; then
  gnome-extensions disable "$UUID" 2>/dev/null || true
  set_enabled off
  rm -rf "$DEST"
  echo "Dock Dodger removido."
  exit 0
fi

version="$(gnome-shell --version 2>/dev/null | grep -oE '[0-9]+' | head -1 || true)"
if [[ -z "$version" || "$version" -lt 45 || "$version" -gt 50 ]]; then
  echo "O Dock Dodger funciona no GNOME Shell 45 a 50 (encontrado: ${version:-nenhum})." >&2
  exit 1
fi

SRC="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"
if [[ ! -f "$SRC/metadata.json" ]]; then
  SRC="$(mktemp -d)"
  trap 'rm -rf "$SRC"' EXIT
  for f in "${FILES[@]}"; do
    curl -fsSL -o "$SRC/$f" "$RAW/$f"
  done
fi

updating=false
[[ -d "$DEST" ]] && updating=true
for f in "${FILES[@]}"; do
  install -Dm644 "$SRC/$f" "$DEST/$f"
done
gnome-extensions enable "$UUID" 2>/dev/null || set_enabled on

if $updating; then
  echo "Dock Dodger atualizado. A versão nova vale a partir do próximo login."
else
  echo "Dock Dodger instalado. Saia e entre de novo na sessão para ativar."
fi
