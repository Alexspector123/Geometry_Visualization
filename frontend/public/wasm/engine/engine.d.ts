/* tslint:disable */
/* eslint-disable */

export class WasmContourer {
    free(): void;
    [Symbol.dispose](): void;
    leaf_count(): number;
    leaves_ptr(): number;
    constructor(expression: string);
    segment_count(): number;
    segments_ptr(): number;
    /**
     * Throws if `depth` exceeds `MAX_DEPTH`.
     */
    set_grid(min_x: number, min_y: number, size: number, depth: number): void;
    solve(max_segments: number): number;
    truncated(): boolean;
}

export class WasmEvaluator {
    free(): void;
    [Symbol.dispose](): void;
    eval_interval(min_x: number, max_x: number, min_y: number, max_y: number, min_z: number, max_z: number): void;
    eval_point(x: number, y: number, z: number): number;
    get_interval_result(): number;
    constructor(expression: string);
    refine_near(x0: number, y0: number, radius: number): Float64Array;
    /**
     * Refines a GRAPH×GRAPH crossing seed onto the simultaneous zero set of `self`
     * and `other`. Returns the seed unchanged (not an error) on non-convergence or
     * a tangent/rank-deficient Jacobian.
     */
    refine_pair_near(other: WasmEvaluator, x0: number, y0: number, radius: number): Float64Array;
}

export class WasmMesher {
    free(): void;
    [Symbol.dispose](): void;
    index_count(): number;
    indices_ptr(): number;
    constructor(expression: string);
    normals_ptr(): number;
    positions_ptr(): number;
    /**
     * Throws if `depth` exceeds `MAX_DEPTH`.
     */
    set_grid(min_x: number, min_y: number, min_z: number, size: number, depth: number): void;
    /**
     * Meshes cells [x0, x0 + span)^3 and returns the index count (0 = no surface).
     */
    solve_chunk(x0: number, y0: number, z0: number, span: number, max_vertices: number): number;
    truncated(): boolean;
    vertex_count(): number;
}

export function check_system_ready(): boolean;

export function main_js(): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_wasmcontourer_free: (a: number, b: number) => void;
    readonly __wbg_wasmevaluator_free: (a: number, b: number) => void;
    readonly __wbg_wasmmesher_free: (a: number, b: number) => void;
    readonly check_system_ready: () => number;
    readonly main_js: () => void;
    readonly wasmcontourer_leaf_count: (a: number) => number;
    readonly wasmcontourer_leaves_ptr: (a: number) => number;
    readonly wasmcontourer_new: (a: number, b: number) => [number, number, number];
    readonly wasmcontourer_segment_count: (a: number) => number;
    readonly wasmcontourer_segments_ptr: (a: number) => number;
    readonly wasmcontourer_set_grid: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly wasmcontourer_solve: (a: number, b: number) => number;
    readonly wasmcontourer_truncated: (a: number) => number;
    readonly wasmevaluator_eval_interval: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly wasmevaluator_eval_point: (a: number, b: number, c: number, d: number) => number;
    readonly wasmevaluator_get_interval_result: (a: number) => number;
    readonly wasmevaluator_new: (a: number, b: number) => [number, number, number];
    readonly wasmevaluator_refine_near: (a: number, b: number, c: number, d: number) => [number, number];
    readonly wasmevaluator_refine_pair_near: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly wasmmesher_index_count: (a: number) => number;
    readonly wasmmesher_indices_ptr: (a: number) => number;
    readonly wasmmesher_new: (a: number, b: number) => [number, number, number];
    readonly wasmmesher_normals_ptr: (a: number) => number;
    readonly wasmmesher_positions_ptr: (a: number) => number;
    readonly wasmmesher_set_grid: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number];
    readonly wasmmesher_solve_chunk: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly wasmmesher_truncated: (a: number) => number;
    readonly wasmmesher_vertex_count: (a: number) => number;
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
