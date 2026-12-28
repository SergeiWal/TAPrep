import { runSandbox, type RunRequest } from './core';
import { sandboxModules } from './modules';

self.onmessage = async (event: MessageEvent<RunRequest>) => {
  self.postMessage(await runSandbox(event.data, sandboxModules));
};
