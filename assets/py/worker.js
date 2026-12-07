// Runs StackSquire's Python interpreter (Dart compiled to WebAssembly) off the main thread,
// so a slow or runaway program can never freeze the page.
import { compile } from './ss.mjs';

const ready = (async () => {
  const bytes = await (await fetch(new URL('./ss.wasm', import.meta.url))).arrayBuffer();
  const app = await compile(bytes);
  const instance = await app.instantiate({});
  instance.invokeMain(); // defines globalThis.ssRun
})();

self.onmessage = async ({ data }) => {
  try {
    await ready;
    const report = globalThis.ssRun(data.code, data.entry, JSON.stringify(data.tests), data.hidden);
    self.postMessage({ id: data.id, report });
  } catch (err) {
    self.postMessage({ id: data.id, error: String((err && err.message) || err) });
  }
};
