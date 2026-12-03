#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"
project_dir="$PWD"
ipa_name="Nazem-3.2.ipa"

for source in Main.swift NativeGlass.swift Info.plist AppIcon.png nazem-ui.js native-glass-bridge.js; do
    if [[ ! -s "$source" ]]; then
        echo "Missing or empty build input: $source" >&2
        exit 1
    fi
done

if ! command -v xcrun >/dev/null || ! sdk_version=$(xcrun --sdk iphoneos --show-sdk-version); then
    echo "Building $ipa_name requires macOS with Xcode 26 and the iPhoneOS SDK." >&2
    exit 1
fi
sdk_major="${sdk_version%%.*}"
if [[ ! "$sdk_major" =~ ^[0-9]+$ ]] || (( sdk_major < 26 )); then
    echo "Building $ipa_name requires iPhoneOS SDK 26 or newer. Found: $sdk_version" >&2
    exit 1
fi
sdk=$(xcrun --sdk iphoneos --show-sdk-path)
xcodebuild -version

build_dir=$(mktemp -d "$project_dir/.nazem32-build.XXXXXX")
trap 'rm -rf "$build_dir"' EXIT
bundle_dir="$build_dir/Payload/Nazem.app"
catalog="$build_dir/IconAssets.xcassets"
partial_plist="$build_dir/icon-partial.plist"
mkdir -p "$bundle_dir" "$catalog/AppIcon.appiconset"

cp Info.plist AppIcon.png nazem-ui.js native-glass-bridge.js "$bundle_dir/"
sips -s format png -z 120 120 AppIcon.png --out "$bundle_dir/AppIcon60x60@2x.png" >/dev/null
sips -s format png -z 180 180 AppIcon.png --out "$bundle_dir/AppIcon60x60@3x.png" >/dev/null
cp AppIcon.png "$catalog/AppIcon.appiconset/"
printf '%s\n' '{"info":{"author":"xcode","version":1}}' > "$catalog/Contents.json"
printf '%s\n' '{"images":[{"filename":"AppIcon.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}}' > "$catalog/AppIcon.appiconset/Contents.json"
xcrun actool "$catalog" --compile "$bundle_dir" --app-icon AppIcon --platform iphoneos \
    --minimum-deployment-target 17.0 --target-device iphone --output-partial-info-plist "$partial_plist"

for resource in "$partial_plist" "$bundle_dir/Assets.car"; do
    if [[ ! -s "$resource" ]]; then
        echo "Asset compiler did not produce ${resource##*/}." >&2
        exit 1
    fi
done

python3 - "$bundle_dir/Info.plist" "$partial_plist" <<'PY'
from pathlib import Path
import plistlib
import sys

target, generated = map(Path, sys.argv[1:])
plist = plistlib.loads(target.read_bytes())
icon_metadata = plistlib.loads(generated.read_bytes())
primary = icon_metadata.get("CFBundleIcons", {}).get("CFBundlePrimaryIcon", {})
if primary.get("CFBundleIconName") != "AppIcon" or not primary.get("CFBundleIconFiles"):
    sys.exit("Asset compiler did not register the AppIcon catalog entry.")
plist.update(icon_metadata)
target.write_bytes(plistlib.dumps(plist))
PY

xcrun --sdk iphoneos swiftc -swift-version 5 -parse-as-library -O -target arm64-apple-ios17.0 \
    -sdk "$sdk" Main.swift NativeGlass.swift -o "$bundle_dir/Nazem"
plutil -lint "$bundle_dir/Info.plist"
if [[ ! -s "$bundle_dir/Nazem" || ! -x "$bundle_dir/Nazem" ]]; then
    echo "The compiler did not produce an executable Nazem binary." >&2
    exit 1
fi
(
    cd "$build_dir"
    zip -q -r -X "$ipa_name" Payload
)

python3 - "$build_dir/$ipa_name" <<'PY'
from pathlib import Path
import plistlib
import sys
import zipfile

bundle = "Payload/Nazem.app/"
with zipfile.ZipFile(sys.argv[1]) as ipa:
    failed = ipa.testzip()
    if failed:
        sys.exit(f"IPA integrity check failed for {failed}.")

    for resource in ("Nazem", "Info.plist", "Assets.car", "AppIcon.png", "AppIcon60x60@2x.png",
                     "AppIcon60x60@3x.png", "nazem-ui.js", "native-glass-bridge.js"):
        if bundle + resource not in ipa.namelist() or ipa.getinfo(bundle + resource).file_size == 0:
            sys.exit(f"IPA is missing the required nonempty asset {resource}.")
    for resource in ("AppIcon.png", "nazem-ui.js", "native-glass-bridge.js"):
        if ipa.read(bundle + resource) != Path(resource).read_bytes():
            sys.exit(f"Packaged {resource} differs from its source.")

    metadata = plistlib.loads(ipa.read(bundle + "Info.plist"))
    required = {
        "CFBundleExecutable": "Nazem",
        "CFBundleIdentifier": "com.nazemviewer.qa32",
        "CFBundleShortVersionString": "3.2",
        "CFBundleVersion": "32",
        "MinimumOSVersion": "17.0",
        "UIDeviceFamily": [1],
    }
    for key, expected in required.items():
        if metadata.get(key) != expected:
            sys.exit(f"IPA has an unexpected {key}.")
PY

mv -f "$build_dir/$ipa_name" "$project_dir/$ipa_name"
echo "Validated unsigned QA archive: $ipa_name"
