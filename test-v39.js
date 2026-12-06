'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ui=fs.readFileSync('nazem-ui.js','utf8');
const swift=fs.readFileSync('Main.swift','utf8');
const layout=fs.readFileSync('nazem-v39.js','utf8');
assert.match(swift,/pageZoom/);
assert.match(swift,/preferredContentMode/);
assert.match(swift,/Slider\(value:\$p\.desktopScale/);
assert.match(swift,/pinchGestureRecognizer\?\.isEnabled = false/);
assert.match(ui,/function selectedAttendanceDetails/);
assert.match(ui,/afterRender\(finish\);\s*return result;/);
assert.match(ui,/function attendanceMismatch/);
assert.match(layout,/v-data-table__mobile-row/);
assert.match(layout,/v-tabs/);
console.log('PASS: attendance guards, desktop pageZoom and responsive layout checks');

