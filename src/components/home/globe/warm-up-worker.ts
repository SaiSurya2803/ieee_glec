// See warm-up.ts. Asking for the extensions makes the browser wait here until graphics are ready.
new OffscreenCanvas(1, 1).getContext('webgl2')?.getSupportedExtensions();
self.postMessage('ready');
