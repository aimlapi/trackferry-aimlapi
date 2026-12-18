import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const block = (src: string, start: string, end: string) => {
  const from = src.indexOf(start);
  assert.notEqual(from, -1, start);
  return src.slice(from, src.indexOf(end, from));
};
const rows = (src: string, pattern: RegExp) => [...src.matchAll(pattern)].map((m) => m.slice(1, 5).join('|'));

const web = rows(block(read('../src/pages/AIMode.tsx'), 'const models', '];'), /\{ id: '([^']*)', title: '([^']*)', kind: '([^']*)', url: '([^']*)' \}/g);
const android = rows(block(read('../../android-native/app/src/main/java/com/trackferry/nativeapp/ui/AiModeSheet.kt'), 'AI_MODEL_PRESETS', '\n)'), /AiPreset\("([^"]*)", "([^"]*)", "([^"]*)", "([^"]*)"\)/g);
const windows = rows(block(read('../../windows-native/src/TrackFerry.Desktop/Pages/SpeakersPage.xaml.cs'), 'ModelPresets =', '};'), /new\("([^"]*)", "([^"]*)", "([^"]*)", "([^"]*)"\)/g);

test('三端回答模型预设一致', () => {
  assert.ok(web.length > 10);
  assert.deepEqual(android, web);
  assert.deepEqual(windows, web);
});

test('AI/ML API 预设走 Chat Completions 官方地址并带图标', () => {
  assert.ok(web.includes('aimlapi|AI/ML API|chat|https://api.aimlapi.com/v1'));
  assert.ok(existsSync(new URL('../src/assets/ai/aimlapi.svg', import.meta.url)));
  assert.ok(existsSync(new URL('../../windows-native/src/TrackFerry.Desktop/Assets/ai/aimlapi.svg', import.meta.url)));
  assert.ok(existsSync(new URL('../../android-native/app/src/main/res/drawable-nodpi/ai_aimlapi.png', import.meta.url)));
  assert.match(read('../../android-native/app/src/main/java/com/trackferry/nativeapp/ui/AiModeSheet.kt'), /"aimlapi" -> R\.drawable\.ai_aimlapi/);
});
