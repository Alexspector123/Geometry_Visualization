use wasm_bindgen::prelude::*;

use crate::core::dual_contouring::Mesher;
use crate::core::evaluator::Engine;
use crate::core::parser::parse_expression;

#[wasm_bindgen]
pub struct WasmMesher {
    mesher: Mesher,
}

#[wasm_bindgen]
impl WasmMesher {
    #[wasm_bindgen(constructor)]
    pub fn new(expression: &str) -> Result<WasmMesher, JsValue> {
        Ok(WasmMesher {
            mesher: Mesher::new(Engine::new(parse_expression(expression)?)?),
        })
    }

    /// Throws if `depth` exceeds `MAX_DEPTH`.
    pub fn set_grid(
        &mut self,
        min_x: f64,
        min_y: f64,
        min_z: f64,
        size: f64,
        depth: u32,
    ) -> Result<(), JsValue> {
        Ok(self.mesher.set_grid(min_x, min_y, min_z, size, depth)?)
    }

    /// Meshes cells [x0, x0 + span)^3 and returns the index count (0 = no surface).
    pub fn solve_chunk(&mut self, x0: u32, y0: u32, z0: u32, span: u32, max_vertices: u32) -> u32 {
        self.mesher.solve_chunk(x0, y0, z0, span, max_vertices)
    }

    pub fn vertex_count(&self) -> u32 {
        (self.mesher.positions.len() / 3) as u32
    }

    pub fn index_count(&self) -> u32 {
        self.mesher.indices.len() as u32
    }

    pub fn truncated(&self) -> bool {
        self.mesher.truncated
    }

    pub fn positions_ptr(&self) -> *const f32 {
        self.mesher.positions.as_ptr()
    }

    pub fn normals_ptr(&self) -> *const f32 {
        self.mesher.normals.as_ptr()
    }

    pub fn indices_ptr(&self) -> *const u32 {
        self.mesher.indices.as_ptr()
    }
}
