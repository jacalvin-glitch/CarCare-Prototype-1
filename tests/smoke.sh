#!/usr/bin/env bash
# CarCare API smoke test.
#
#   ./tests/smoke.sh                               # against localhost:3000
#   BASE_URL=https://xxxx.lambda-url.us-east-1.on.aws ./tests/smoke.sh
#
# Checks that the API is up, that live Supabase reads work, and - the part
# that matters for the Level 3 spec - that role scoping actually changes what
# comes back and that employees are blocked from owner-only writes.

BASE_URL="${BASE_URL:-http://localhost:3000}"
PASS=0; FAIL=0

ok()   { printf '  \033[32mPASS\033[0m  %s\n' "$1"; PASS=$((PASS+1)); }
bad()  { printf '  \033[31mFAIL\033[0m  %s\n' "$1"; FAIL=$((FAIL+1)); }
info() { printf '        %s\n' "$1"; }

req() { # req METHOD PATH [USER_ID] [BODY] -> prints "status<newline>body"
  local method="$1" path="$2" uid="${3:-}" body="${4:-}"
  local args=(-s -w '\n%{http_code}' -X "$method" --max-time 25)
  [[ -n "$uid"  ]] && args+=(-H "X-User-Id: $uid")
  [[ -n "$body" ]] && args+=(-H 'Content-Type: application/json' -d "$body")
  curl "${args[@]}" "$BASE_URL$path" 2>/dev/null
}
status() { tail -n1 <<<"$1"; }
body()   { sed '$d' <<<"$1"; }
count()  { body "$1" | grep -o '"vehicle_id"' | wc -l | tr -d ' '; }

echo "CarCare API smoke test"
echo "Target: $BASE_URL"
echo

echo "Reachability"
r=$(req GET /api/health)
if [[ "$(status "$r")" == "200" ]]; then
  ok "GET /api/health"
  if grep -q '"supabase_configured":true' <<<"$(body "$r")"; then
    ok "Supabase credentials present"
  else
    bad "Supabase credentials MISSING - set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"
  fi
else
  bad "GET /api/health returned $(status "$r") - is the API running at $BASE_URL?"
  echo; echo "Cannot continue without a reachable API."; exit 1
fi
echo

echo "Public reads (no login required)"
for p in /api/vehicles /api/shops /api/service /api/maintenance /api/mileage /api/users; do
  r=$(req GET "$p")
  [[ "$(status "$r")" == "200" ]] && ok "GET $p" || bad "GET $p returned $(status "$r")"
done
echo

echo "Live data is actually present"
r=$(req GET /api/vehicles)
n=$(count "$r")
if [[ "$n" -gt 0 ]]; then
  ok "$n vehicles returned from Supabase"
else
  bad "0 vehicles returned - has db/01_schema.sql and db/02_seed.sql been run?"
fi
r=$(req GET /api/maintenance)
m=$(body "$r" | grep -o '"maintenance_rule_id"' | wc -l | tr -d ' ')
[[ "$m" -gt 0 ]] && ok "$m maintenance projections computed" || bad "0 maintenance projections"
echo

# Pull real demo user ids out of /api/users so this test needs no hardcoding.
users=$(body "$(req GET /api/users)")
owner_id=$(grep -o '{[^{}]*"role":"owner"[^{}]*' <<<"$(sed 's/},{/}\n{/g' <<<"$users")" \
  | grep -o '"user_id":"[^"]*' | head -1 | cut -d'"' -f4)
emp_id=$(sed 's/},{/}\n{/g' <<<"$users" | grep '"role":"employee"' \
  | grep -o '"user_id":"[^"]*' | head -1 | cut -d'"' -f4)

echo "Role scoping"
if [[ -z "$owner_id" || -z "$emp_id" ]]; then
  bad "Could not find both an owner and an employee in /api/users"
  info "Run db/02_seed.sql so the demo accounts exist."
else
  info "owner=$owner_id"
  info "employee=$emp_id"

  anon_n=$(count "$(req GET /api/vehicles)")
  own_n=$(count "$(req GET /api/vehicles "$owner_id")")
  emp_n=$(count "$(req GET /api/vehicles "$emp_id")")
  info "vehicles visible - anonymous:$anon_n owner:$own_n employee:$emp_n"

  if [[ "$own_n" -lt "$anon_n" ]]; then
    ok "Owner's list is scoped to their garages (fewer than the public set)"
  else
    bad "Owner sees as much as anonymous - garage scoping is not filtering"
  fi

  r=$(req GET /api/users/me "$owner_id")
  grep -q '"role":"owner"' <<<"$(body "$r")" \
    && ok "GET /api/users/me reports owner" \
    || bad "GET /api/users/me did not report owner"

  r=$(req GET /api/users/me "$emp_id")
  grep -q '"role":"employee"' <<<"$(body "$r")" \
    && ok "GET /api/users/me reports employee" \
    || bad "GET /api/users/me did not report employee"
fi
echo

echo "Authorization is enforced server-side"
r=$(req POST /api/vehicles "" '{}')
[[ "$(status "$r")" == "401" ]] \
  && ok "Anonymous POST /api/vehicles rejected (401)" \
  || bad "Anonymous POST /api/vehicles returned $(status "$r"), expected 401"

if [[ -n "$emp_id" ]]; then
  r=$(req POST /api/vehicles "$emp_id" '{"display_label":"smoke test"}')
  if [[ "$(status "$r")" == "403" ]]; then
    ok "Employee POST /api/vehicles forbidden (403)"
  else
    bad "Employee POST /api/vehicles returned $(status "$r"), expected 403"
  fi
fi

r=$(req GET /api/nope)
[[ "$(status "$r")" == "404" ]] && ok "Unknown route returns 404" || bad "Unknown route returned $(status "$r")"
echo

echo "----------------------------------------"
echo "passed: $PASS   failed: $FAIL"
[[ "$FAIL" -eq 0 ]] && echo "All checks passed." || echo "Some checks failed - see above."
exit $(( FAIL > 0 ? 1 : 0 ))
