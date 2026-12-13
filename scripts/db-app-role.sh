#!/usr/bin/env bash
# Sets a random password on the app's database role and saves the app's connection string in
# .env.hosted. Asks for the OWNER connection string (Supabase: Connect > URI, user postgres...)
# without echo; nothing is printed or stored except .env.hosted.
# Node from nvm when it is not on the PATH already (nvm only loads in interactive shells).
command -v node >/dev/null 2>&1 || { [ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"; }
cd "$(dirname "$0")/.." || exit 1

read -rsp "Paste the Supabase owner connection string (nothing will appear) and press Enter: " URL
echo
URL="${URL#DATABASE_URL=}"
URL="${URL//[[:space:]]/}"
URL="${URL#[\"\']}"
URL="${URL%[\"\']}"
case "$URL" in
  postgres://*|postgresql://*) ;;
  *) echo "That does not look like a postgresql:// string. Nothing was changed."; exit 1 ;;
esac
OWNER_URL="$URL" npx tsx scripts/db-app-role.ts
