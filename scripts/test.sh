#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
node --check web/app.js
node --test tests/calendar.test.js
if [[ "$(uname -s)" == Darwin ]]; then
  mkdir -p .build/cache
  xcrun swiftc -module-cache-path .build/cache macos/Store.swift tests/StoreTests.swift -o .build/StoreTests
  .build/StoreTests
fi
