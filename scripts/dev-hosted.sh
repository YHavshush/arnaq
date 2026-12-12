#!/usr/bin/env bash
# Runs the app on http://localhost:3300 against the hosted Supabase database. The connection
# string is asked for without echo and only lives in this process: it is not written to a file.
# Use the Supabase "Session pooler" string (URI tab).
# Node from nvm when it is not on the PATH already (nvm only loads in interactive shells).
command -v node >/dev/null 2>&1 || { [ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"; }
cd "$(dirname "$0")/.." || exit 1

read -rsp "Paste your Supabase connection string (nothing will appear) and press Enter: " URL
echo

URL="${URL#DATABASE_URL=}"
URL="${URL//[[:space:]]/}"
URL="${URL#[\"\']}"
URL="${URL%[\"\']}"

case "$URL" in
  postgres://*|postgresql://*) ;;
  *)
    echo "That does not look like a postgresql:// string. Nothing was changed."
    exit 1
    ;;
esac
case "$URL" in
  *\?*) SEP="&" ;;
  *) SEP="?" ;;
esac

echo "arnaq runs on http://localhost:3300 against your Supabase database. Stop: Ctrl-C."
DATABASE_URL="${URL}${SEP}sslmode=require" npm run dev -- -p 3300
