#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .build/cache dist
stage="$(mktemp -d .build/bundle.XXXXXX)"
app="$stage/拾日.app"
resources="$app/Contents/Resources"
mkdir -p "$app/Contents/MacOS" "$resources/web"
cp macos/Info.plist "$app/Contents/Info.plist"
plutil -lint "$app/Contents/Info.plist"
cp web/{index.html,style.css,app.js,core.js} "$resources/web/"
xcrun swiftc -swift-version 5 -module-cache-path .build/cache -O -target arm64-apple-macosx15.0 macos/main.swift macos/Store.swift -o "$app/Contents/MacOS/Shiri"
xcrun swift -module-cache-path .build/cache scripts/icon.swift "$resources/AppIcon.icns"
codesign --force --sign - --timestamp=none "$app"
codesign --verify --strict "$app"
if [[ -e dist/拾日.app ]]; then mv dist/拾日.app "$stage/previous.app"; fi
mv "$app" dist/
ditto --norsrc --noextattr --noqtn -c -k --keepParent dist/拾日.app "$stage/Shiri-macOS-arm64.zip"
mv "$stage/Shiri-macOS-arm64.zip" dist/
echo "Built dist/拾日.app"
