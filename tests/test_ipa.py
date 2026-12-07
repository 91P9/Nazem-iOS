import plistlib
import runpy
import struct
import tempfile
import unittest
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
VALIDATOR = runpy.run_path(str(ROOT / "verify-ipa.py"))
VERIFY = VALIDATOR["verify_ipa"]
APP = VALIDATOR["APP"]


def executable(*, cpu=0x0100000C, platform=2, minimum=17 << 16, sdk=26 << 16):
    command = struct.pack("<6I", 0x32, 24, platform, minimum, sdk, 0)
    return struct.pack("<8I", 0xFEEDFACF, cpu, 0, 2, 1, len(command), 0, 0) + command


class IPAVerification(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.source = Path(workspace.name)
        self.path = self.source / "Nazem-3.2.ipa"
        for name in VALIDATOR["RESOURCES"]:
            (self.source / name).write_bytes(name.encode())

        plist = dict(VALIDATOR["REQUIRED_METADATA"])
        plist["CFBundleIcons"] = {
            "CFBundlePrimaryIcon": {
                "CFBundleIconName": "AppIcon",
                "CFBundleIconFiles": ["AppIcon60x60"],
            },
        }
        self.entries = {
            name: name.encode() for name in VALIDATOR["REQUIRED_FILES"]
        }
        self.entries["Info.plist"] = plistlib.dumps(plist)
        self.entries["Nazem"] = executable()
        self.entries["LaunchScreen.storyboardc/Info.plist"] = b"test storyboard"

    def archive(self):
        with zipfile.ZipFile(self.path, "w") as ipa:
            for name, contents in self.entries.items():
                ipa.writestr(APP + name, contents)

    def test_accepts_device_ipa(self):
        self.archive()
        self.assertEqual(VERIFY(self.path, self.source), "26.0.0")

    def test_rejects_wrong_architecture_and_platform(self):
        for wrong, expected in [
            (executable(cpu=0x01000007), "arm64 Mach-O"),
            (executable(platform=7), "iPhoneOS"),
            (executable(minimum=18 << 16), "iPhoneOS 17.0"),
            (executable(sdk=25 << 16), "SDK 26"),
            (b"a nonempty pretend executable", "Mach-O header"),
            (executable()[:-1], "invalid Mach-O command table"),
        ]:
            with self.subTest(expected=expected):
                self.entries["Nazem"] = wrong
                self.archive()
                with self.assertRaisesRegex(ValueError, expected):
                    VERIFY(self.path, self.source)

    def test_rejects_missing_launch_storyboard(self):
        del self.entries["LaunchScreen.storyboardc/Info.plist"]
        self.archive()
        with self.assertRaisesRegex(ValueError, "compiled launch storyboard"):
            VERIFY(self.path, self.source)

    def test_rejects_stale_resources(self):
        self.entries["nazem-ui.js"] = b"stale"
        self.archive()
        with self.assertRaisesRegex(ValueError, "differs from the source"):
            VERIFY(self.path, self.source)

    def test_rejects_missing_catalog(self):
        del self.entries["Assets.car"]
        self.archive()
        with self.assertRaisesRegex(ValueError, "missing required nonempty file"):
            VERIFY(self.path, self.source)

    def test_rejects_removed_glass_menu_bridge(self):
        self.entries["native-glass-bridge.js"] = b"obsolete bridge"
        self.archive()
        with self.assertRaisesRegex(ValueError, "removed glass-menu bridge"):
            VERIFY(self.path, self.source)

    def test_rejects_wrong_app_identity(self):
        plist = plistlib.loads(self.entries["Info.plist"])
        plist["CFBundleIdentifier"] = "com.example.wrong"
        self.entries["Info.plist"] = plistlib.dumps(plist)
        self.archive()
        with self.assertRaisesRegex(ValueError, "CFBundleIdentifier"):
            VERIFY(self.path, self.source)
