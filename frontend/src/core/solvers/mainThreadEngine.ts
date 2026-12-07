import initWasm, { WasmEvaluator } from '../../../public/wasm/engine';

let ready: Promise<void> | null = null;

const copyInit = (): Promise<void> => {
  if (!ready) {
    const wasmUrl = new URL('/wasm/engine/engine_bg.wasm', window.location.origin).href;
    ready = initWasm(wasmUrl).then(() => undefined);
  }
  return ready;
};

interface IEntry {
  expression: string;
  evaluator: WasmEvaluator;
  freed: boolean;
}

class EvaluatorCache {
  private entries = new Map<string, IEntry>();

  get(ownerId: string, expression: string): WasmEvaluator {
    const entry = this.entries.get(ownerId);
    if (entry) {
      if (entry.expression === expression) return entry.evaluator;
      this.entries.delete(ownerId);
      this.freeEntry(entry);
    }

    const evaluator = new WasmEvaluator(expression);
    this.entries.set(ownerId, { expression, evaluator, freed: false });
    return evaluator;
  }

  peek(ownerId: string): WasmEvaluator | undefined {
    return this.entries.get(ownerId)?.evaluator;
  }

  release(ownerId: string): void {
    const entry = this.entries.get(ownerId);
    if (entry) this.freeEntry(entry);
    this.entries.delete(ownerId);
  }

  private freeEntry(entry: IEntry): void {
    if (entry.freed) return;
    entry.evaluator.free();
    entry.freed = true;
  }
}

export const mainThreadEvaluators = new EvaluatorCache();

// Latest expression requested per owner tracking
const lastestExpression = new Map<string, string>();

/// Call once per visible graph, on mount and whenever its expression changes
export const syncMainThreadEvaluator = (ownerId: string, expression: string): void => {
  lastestExpression.set(ownerId, expression);
  void copyInit().then(() => {
    if (lastestExpression.get(ownerId) !== expression) return;
    mainThreadEvaluators.get(ownerId, expression);
  });
};

/// Call on unmount/Empty-expression to free the evaluator
export const releaseMainThreadEvaluator = (ownerId: string): void => {
  lastestExpression.delete(ownerId);
  mainThreadEvaluators.release(ownerId);
};
