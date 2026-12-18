#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"
project_dir="$PWD"
ipa_name="ناظم 57.ipa"

for source in Main.swift Daily.swift Report.swift NazemIntent.swift Nazem.xcodeproj/project.pbxproj Info.plist LaunchScreen.storyboard AppIcon.png nazem-ui.js nazem-v39.js verify-ipa.py; do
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

build_dir=$(mktemp -d "$project_dir/.nazem57-build.XXXXXX")
trap 'rm -rf "$build_dir"' EXIT
bundle_dir="$build_dir/Payload/Nazem.app"
catalog="$build_dir/IconAssets.xcassets"
partial_plist="$build_dir/icon-partial.plist"
mkdir -p "$bundle_dir" "$catalog/AppIcon.appiconset"

cp Info.plist AppIcon.png nazem-ui.js nazem-v39.js "$bundle_dir/"
xcrun ibtool --compile "$bundle_dir/LaunchScreen.storyboardc" --minimum-deployment-target 17.0 --target-device iphone LaunchScreen.storyboard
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

# Use the Xcode target to extract and package App Intents for Shortcuts.
xcodebuild -project Nazem.xcodeproj -target Nazem -configuration Release -sdk iphoneos \
    ARCHS=arm64 ONLY_ACTIVE_ARCH=NO CODE_SIGNING_ALLOWED=NO \
    SYMROOT="$build_dir/products" OBJROOT="$build_dir/objects" \
    CONFIGURATION_BUILD_DIR="$build_dir/binary" build
compiled="$build_dir/binary/Nazem.app"
cp "$compiled/Nazem" "$bundle_dir/Nazem"
test -s "$compiled/Metadata.appintents/extract.actionsdata"
cp -R "$compiled/Metadata.appintents" "$bundle_dir/"
plutil -lint "$bundle_dir/Info.plist"
if [[ ! -s "$bundle_dir/Nazem" || ! -x "$bundle_dir/Nazem" ]]; then
    echo "The compiler did not produce an executable Nazem binary." >&2
    exit 1
fi
(
    cd "$build_dir"
    zip -q -r -X "$ipa_name" Payload
)

python3 verify-ipa.py "$build_dir/$ipa_name"

mv -f "$build_dir/$ipa_name" "$project_dir/$ipa_name"
echo "Validated unsigned QA archive: $ipa_name"
shasum -a 256 "$ipa_name"


