#!/usr/bin/env bash
# Builds a one-file web preview of the app (no server needed; sample gift ideas).
# Output: mobile/web-preview/index.html — open it in a browser or share it.
set -euo pipefail
cd "$(dirname "$0")/.."
cp app.json /tmp/app.json.preview-backup
trap 'cp /tmp/app.json.preview-backup app.json' EXIT
# One JS file instead of a file per screen, so everything fits in index.html.
node -e '
const fs=require("fs");const c=JSON.parse(fs.readFileSync("app.json","utf8"));
c.expo.plugins=c.expo.plugins.map(p=>p==="expo-router"?["expo-router",{asyncRoutes:false}]:p);
c.expo.web={...c.expo.web,output:"single"};
fs.writeFileSync("app.json",JSON.stringify(c,null,2));'
rm -rf /tmp/web-preview-dist
EXPO_PUBLIC_PREVIEW=1 CI=1 npx expo export -p web --output-dir /tmp/web-preview-dist
mkdir -p web-preview
python3 -I scripts/inline-web-preview.py /tmp/web-preview-dist web-preview/index.html
echo "Web preview: $(pwd)/web-preview/index.html"
