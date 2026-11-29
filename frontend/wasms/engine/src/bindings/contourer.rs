use wasm_bindgen::prelude::*;

use crate::core::contourer::Contourer;

#[wasm_bindgen]
pub struct WasmContourer {
    contourer: Contourer,
}

#[wasm_bindgen]
impl WasmContourer {
    #[wasm_bindgen(constructor)]
    pub fn new(expression: &str) -> Result<WasmContourer, JsValue> {
        Ok(WasmContourer {
            contourer: Contourer::new(expression)?,
        })
    }

    /// Throws if `depth` exceeds `MAX_DEPTH`.
    pub fn set_grid(
        &mut self,
        min_x: f64,
        min_y: f64,
        size: f64,
        depth: u32,
    ) -> Result<(), JsValue> {
        Ok(self.contourer.set_grid(min_x, min_y, size, depth)?)
    }

    pub fn solve(&mut self, max_segments: u32) -> u32 {
        self.contourer.solve(max_segments as usize) as u32
    }

    pub fn segment_count(&self) -> u32 {
        self.contourer.segment_count() as u32
    }

    pub fn leaf_count(&self) -> u32 {
        self.contourer.leaf_count() as u32
    }

    pub fn truncated(&self) -> bool {
        self.contourer.truncated
    }

    pub fn segments_ptr(&self) -> *const f32 {
        self.contourer.segments.as_ptr()
    }

    pub fn leaves_ptr(&self) -> *const f32 {
        self.contourer.leaves.as_ptr()
    }
}
