#!/usr/bin/env bash
# Migrates (and seeds) the hosted Postgres. Asks for the connection string without showing it, so it
# never ends up in the shell history, the terminal scrollback or a chat.
# Use the Supabase "Session pooler" string (port 5432) if your network has no IPv6.
# Node from nvm when it is not on the PATH already (nvm only loads in interactive shells).
command -v node >/dev/null 2>&1 || { [ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"; }
cd "$(dirname "$0")/.." || exit 1

read -rsp "Paste your Supabase connection string (nothing will appear) and press Enter: " URL
echo

# Forgive a pasted "DATABASE_URL=", surrounding quotes and stray whitespace or newlines.
URL="${URL#DATABASE_URL=}"
URL="${URL//[[:space:]]/}"
URL="${URL#[\"\']}"
URL="${URL%[\"\']}"

case "$URL" in
  postgres://*|postgresql://*) ;;
  *)
    case "$URL" in
      *://*) echo "That is a URL, but not a postgresql:// one." ;;
      *) echo "There is no '://' in what you pasted: it does not look like a connection string (only a password?)." ;;
    esac
    echo "In Supabase, use Connect > the URI tab, not 'psql' or 'Key-value'. Nothing was changed."
    exit 1
    ;;
esac
case "$URL" in
  *\?*) SEP="&" ;;
  *) SEP="?" ;;
esac

DATABASE_URL="${URL}${SEP}sslmode=require" npm run db:migrate
