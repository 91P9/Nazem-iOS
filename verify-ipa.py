"""Verify a Nazem 3.9 device IPA against its checked-out resources."""

import argparse
import plistlib
import struct
import sys
import zipfile
from pathlib import Path


APP = "Payload/Nazem.app/"
RESOURCES = ("AppIcon.png", "nazem-ui.js", "nazem-v39.js")
REQUIRED_FILES = (*RESOURCES, "Nazem", "Info.plist", "Assets.car",
                  "AppIcon60x60@2x.png", "AppIcon60x60@3x.png")
REQUIRED_METADATA = {
    "CFBundleExecutable": "Nazem",
    "CFBundleName": "ناظم",
    "CFBundleDisplayName": "ناظم",
    "CFBundleIdentifier": "com.nazemviewer.qa32",
    "CFBundleShortVersionString": "3.23",
    "CFBundleVersion": "54",
    "MinimumOSVersion": "17.0",
    "UILaunchStoryboardName": "LaunchScreen",
    "UIDeviceFamily": [1],
}
MH_MAGIC_64 = 0xFEEDFACF
CPU_TYPE_ARM64 = 0x0100000C
MH_EXECUTE = 0x2
LC_BUILD_VERSION = 0x32
PLATFORM_IOS = 2
MIN_IOS = 17 << 16
MIN_SDK = 26 << 16


def verify_mach_o(data):
    if len(data) < 32:
        raise ValueError("Nazem has a truncated Mach-O header.")
    magic, cpu, _, file_type, count, size, _, _ = struct.unpack_from("<8I", data)
    if (magic, cpu, file_type) != (MH_MAGIC_64, CPU_TYPE_ARM64, MH_EXECUTE):
        raise ValueError("Nazem must be a thin, executable arm64 Mach-O.")
    offset, end = 32, 32 + size
    if end > len(data) or count > size // 8:
        raise ValueError("Nazem has an invalid Mach-O command table.")

    actual_sdk = None
    for _ in range(count):
        if offset + 8 > end:
            raise ValueError("Nazem has a truncated Mach-O load command.")
        command, length = struct.unpack_from("<2I", data, offset)
        if length < 8 or length % 8 or offset + length > end:
            raise ValueError("Nazem has a malformed Mach-O load command.")
        if command == LC_BUILD_VERSION:
            if length < 24 or actual_sdk is not None:
                raise ValueError("Nazem has an invalid Mach-O build version command.")
            platform, minimum, actual_sdk = struct.unpack_from("<3I", data, offset + 8)
            if platform != PLATFORM_IOS or minimum != MIN_IOS or actual_sdk < MIN_SDK:
                raise ValueError("Nazem must target iPhoneOS 17.0 with iPhoneOS SDK 26 or later.")
        offset += length
    if offset != end or actual_sdk is None:
        raise ValueError("Nazem is missing a valid iPhoneOS build version command.")

    return f"{actual_sdk >> 16}.{(actual_sdk >> 8) & 255}.{actual_sdk & 255}"


def verify_ipa(path, source):
    with zipfile.ZipFile(path) as ipa:
        entries = ipa.namelist()
        if APP + "native-glass-bridge.js" in entries:
            raise ValueError("IPA must not include the removed glass-menu bridge.")
        if len(entries) != len(set(entries)):
            raise ValueError("IPA contains duplicate entries.")
        if failed := ipa.testzip():
            raise ValueError(f"IPA integrity check failed for {failed}.")

        for resource in REQUIRED_FILES:
            if APP + resource not in entries or ipa.getinfo(APP + resource).file_size == 0:
                raise ValueError(f"IPA is missing required nonempty file {resource}.")
        if not any(name.startswith(APP + "LaunchScreen.storyboardc/") for name in entries):
            raise ValueError("IPA is missing the compiled launch storyboard.")
        for resource in RESOURCES:
            if ipa.read(APP + resource) != (source / resource).read_bytes():
                raise ValueError(f"Packaged {resource} differs from the source.")

        metadata = plistlib.loads(ipa.read(APP + "Info.plist"))
        for key, expected in REQUIRED_METADATA.items():
            if metadata.get(key) != expected:
                raise ValueError(f"IPA has an unexpected {key}.")
        icon = metadata.get("CFBundleIcons", {}).get("CFBundlePrimaryIcon", {})
        if icon.get("CFBundleIconName") != "AppIcon" or not icon.get("CFBundleIconFiles"):
            raise ValueError("IPA has no registered AppIcon catalog entry.")

        return verify_mach_o(ipa.read(APP + "Nazem"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ipa", type=Path)
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parent)
    args = parser.parse_args()
    try:
        sdk = verify_ipa(args.ipa, args.source)
    except (OSError, ValueError, zipfile.BadZipFile) as error:
        sys.exit(str(error))
    print(f"Verified arm64 iPhoneOS IPA (iOS 17.0+, SDK {sdk}): {args.ipa.name}")


if __name__ == "__main__":
    main()


