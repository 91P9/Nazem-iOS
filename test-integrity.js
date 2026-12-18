'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const main = read('Main.swift');
const ui = read('nazem-ui.js');
const plist = read('Info.plist');
const build = read('build.sh');
const workflow = read('.github/workflows/build-nazem-3.2-updated.yml');
const verifier = read('verify-ipa.py');

assert.deepEqual([...main.matchAll(/Palette\(id:"([^"]+)"/g)].map(match => match[1]), ['original', 'sand', 'night', 'violet']);
assert.doesNotMatch(main, /\.glassEffect\(|NativeGlassSurface|nazemGlassTouch|native-glass-bridge/);
assert.match(main, /WebSurface\(web: browser\.web\)/);
assert.doesNotMatch(ui, /backdrop-filter|data-nz-glass-holding|data-nz-glass-eligible/);
assert.match(main, /websiteDataStore = WKWebsiteDataStore\(forIdentifier:profile\.id\)/);
assert.match(main, /object\(forInfoDictionaryKey: "CFBundleShortVersionString"\)/);
assert.match(main, /البقاء للحفظ/);
assert.match(main, /إدارة الحسابات/);
assert.match(ui, /window\.__nazemUI\s*=/);
assert.match(plist, /<key>CFBundleShortVersionString<\/key>\s*<string>3\.23<\/string>/);
assert.match(plist, /<key>CFBundleVersion<\/key>\s*<string>57<\/string>/);
assert.match(verifier, /"CFBundleShortVersionString": "3\.23"/);
assert.match(verifier, /"CFBundleVersion": "57"/);
assert.match(plist, /<key>CFBundleDisplayName<\/key>\s*<string>ناظم<\/string>/);
assert.match(plist, /<key>CFBundleName<\/key>\s*<string>ناظم<\/string>/);
assert.match(plist, /<key>CFBundleIdentifier<\/key>\s*<string>com\.nazemviewer\.qa32<\/string>/);
assert.match(plist, /<key>UISupportedInterfaceOrientations<\/key>[\s\S]{0,180}UIInterfaceOrientationLandscapeLeft[\s\S]{0,100}UIInterfaceOrientationLandscapeRight/);
assert.match(build, /ARCHS=arm64/);
assert.match(read('Nazem.xcodeproj/project.pbxproj'), /IPHONEOS_DEPLOYMENT_TARGET = 17\.0/);
assert.match(build, /Metadata\.appintents/);
assert.doesNotMatch(build, /NativeGlass\.swift|native-glass-bridge\.js/);
assert.match(main, /ignoresViewportScaleLimits = true/);
assert.match(main, /pinchGestureRecognizer\?\.isEnabled = p\.pinchZoom/);
assert.match(main, /pinchGestureRecognizer\?\.isEnabled = false/);
assert.match(main, /user-scalable=no/);
assert.match(main, /nz\.theme\.followsSystem/);
assert.match(workflow, /macos-26-intel/);
assert.match(workflow, /bash build\.sh/);
assert.match(workflow, /codex\/nazem-3\.9-complete-ui/);
assert.match(workflow, /ناظم 57\.ipa/);
assert.ok(Buffer.byteLength(workflow) < 500_000);
assert.doesNotMatch(workflow, /NAZEM_PAYLOAD/);
console.log('PASS: native menu interception removed, scrollable WebView retained, student follow-up and package integrity checks');


