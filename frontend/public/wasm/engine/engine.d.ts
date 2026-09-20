/* tslint:disable */
/* eslint-disable */

export class WasmEvaluator {
    free(): void;
    [Symbol.dispose](): void;
    eval_interval(min_x: number, max_x: number, min_y: number, max_y: number, min_z: number, max_z: number): void;
    eval_point(x: number, y: number, z: number): number;
    get_interval_result(): number;
    constructor(expression: string);
}

export function check_system_ready(): boolean;

export function main_js(): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_wasmevaluator_free: (a: number, b: number) => void;
    readonly check_system_ready: () => number;
    readonly main_js: () => void;
    readonly wasmevaluator_eval_interval: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly wasmevaluator_eval_point: (a: number, b: number, c: number, d: number) => number;
    readonly wasmevaluator_get_interval_result: (a: number) => number;
    readonly wasmevaluator_new: (a: number, b: number) => [number, number, number];
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
