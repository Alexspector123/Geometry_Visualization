let wasmMemory: WebAssembly.Memory | null = null;

export const setWasmMemory = (memory: WebAssembly.Memory): void => {
  wasmMemory = memory;
};

export const getWasmMemory = (): WebAssembly.Memory => {
  if (!wasmMemory) {
    throw new Error('Wasm memory not initialized. Call setWasmMemory() first.');
  }
  return wasmMemory;
};
