#!/usr/bin/env bash
# Publicação exclusiva do AMILLI. Não grava tokens nem altera configurações globais.
set -euo pipefail
cd "$(dirname "$0")/.."
export GH_HOST=github.com
repo=httpsdebs/AMILLI
remote=https://github.com/$repo.git
login=$(gh api user --jq .login)
[[ "$login" == httpsdebs ]] || { echo 'A conta ativa no GitHub CLI precisa ser httpsdebs.' >&2; exit 1; }
[[ "$(git branch --show-current)" == main && -z "$(git status --porcelain)" ]] || { echo 'A publicação requer a revisão salva na main e sem modificações pendentes.' >&2; exit 1; }
if ! git remote get-url origin >/dev/null 2>&1; then git remote add origin "$remote"; fi
[[ "$(git remote get-url --push --all origin)" == "$remote" ]] || exit 1
if ! result=$(gh api "repos/$repo" --jq .visibility 2>&1); then
  [[ "$result" == *"HTTP 404"* ]] || { echo "$result" >&2; exit 1; }
  gh repo create "$repo" --public
elif [[ "$result" != public ]]; then
  echo 'O repositório já existe e não é público. Visibilidade preservada.' >&2
  exit 1
fi
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push --set-upstream origin main refs/tags/amilli-original
if mode=$(gh api "repos/$repo/pages" --jq .build_type 2>&1); then
  if [[ "$mode" != workflow ]]; then gh api -X PUT "repos/$repo/pages" -f build_type=workflow --silent; fi
elif [[ "$mode" == *"HTTP 404"* ]]; then
  gh api -X POST "repos/$repo/pages" -f build_type=workflow --silent
else
  echo "$mode" >&2
  exit 1
fi
head=$(git rev-parse HEAD)
for n in {1..20}; do
  run=$(gh run list -R "$repo" -w pages.yml --commit "$head" --limit 1 --json databaseId --jq '.[0].databaseId // empty' || true)
  [[ -n "$run" ]] && break
  sleep 3
done
[[ -n "$run" ]] || { echo 'Não foi possível localizar o workflow da revisão.' >&2; exit 1; }
gh run watch "$run" -R "$repo" --exit-status
gh api "repos/$repo/pages" --jq .html_url
