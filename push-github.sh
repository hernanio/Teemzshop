#!/usr/bin/env bash
# Cria o repositório GitHub e faz push do branch main.
# Uso:  GH_TOKEN=ghp_xxx ./push-github.sh [nome-do-repo]
# O token NUNCA é escrito em ficheiros, git config ou histórico.
set -euo pipefail

REPO_NAME="${1:-teemz-shop}"
TOKEN="${GH_TOKEN:-${1:-}}"
if [ -z "${GH_TOKEN:-}" ]; then
  if [ -z "${1:-}" ]; then
    echo "Falta o token. Usa: GH_TOKEN=ghp_xxx ./push-github.sh" >&2; exit 1
  fi
  REPO_NAME="teemz-shop"
  TOKEN="$1"
fi

API="https://api.github.com"
auth() { curl -sS -m 30 -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28" "$@"; }

echo "→ a validar o token…"
LOGIN=$(auth "$API/user" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("login",""))')
[ -n "$LOGIN" ] || { echo "Token inválido ou sem scope 'repo'." >&2; exit 1; }
echo "  utilizador: $LOGIN"

echo "→ a criar/reutilizar $LOGIN/$REPO_NAME…"
CODE=$(auth -o /tmp/repo.json -w '%{http_code}' -X POST "$API/user/repos" \
  -d "{\"name\":\"$REPO_NAME\",\"private\":true,\"description\":\"Tee Mz — loja de camisolas, sapatilhas e chinelos (Maputo)\",\"has_issues\":true,\"has_wiki\":false}")
case "$CODE" in
  201) echo "  repositório criado" ;;
  422) echo "  repositório já existia — a reutilizar" ;;
  *)   echo "  erro $CODE: $(head -c 300 /tmp/repo.json)" >&2; exit 1 ;;
esac

cd "$(dirname "$0")"
# a pasta pode vir de um zip sem histórico: cria o repositório se faltar
if ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "→ a iniciar repositório local…"
  git init -q -b main
  git add -A
  git -c user.name="Tee Mz" -c user.email="store@teemz.shop" commit -q -m "Tee Mz storefront"
fi
echo "→ a enviar $(git rev-list --count main) commit(s) / $(git ls-files | wc -l) ficheiros…"
git -c credential.helper= push --quiet \
  "https://x-access-token:$TOKEN@github.com/$LOGIN/$REPO_NAME.git" main:main
echo "  push concluído"

echo "→ a confirmar…"
auth "$API/repos/$LOGIN/$REPO_NAME" | python3 -c 'import sys,json;d=json.load(sys.stdin);print("  repo:",d["full_name"],"| branch:",d.get("default_branch"),"| privado:",d.get("private"))'
echo "OK → https://github.com/$LOGIN/$REPO_NAME"
