use wasm_bindgen::prelude::*;

use crate::core::evaluator::Engine;
use crate::core::interval::Interval;
use crate::core::parser::parse_expression;

#[wasm_bindgen]
pub struct WasmEvaluator {
    engine: Engine,
    interval_no_buffer: [f64; 2],
}

#[wasm_bindgen]
impl WasmEvaluator {
    #[wasm_bindgen(constructor)]
    pub fn new(expression: &str) -> Result<WasmEvaluator, JsValue> {
        Ok(WasmEvaluator {
            engine: Engine::new(parse_expression(expression)?)?,
            interval_no_buffer: [0.0; 2],
        })
    }

    pub fn eval_point(&self, x: f64, y: f64, z: f64) -> f64 {
        self.engine.eval_f64(x, y, z)
    }

    pub fn eval_interval(
        &mut self,
        min_x: f64,
        max_x: f64,
        min_y: f64,
        max_y: f64,
        min_z: f64,
        max_z: f64,
    ) {
        let ix = Interval::new(min_x, max_x);
        let iy = Interval::new(min_y, max_y);
        let iz = Interval::new(min_z, max_z);

        let result = self.engine.eval_interval(ix, iy, iz);

        self.interval_no_buffer[0] = result.min;
        self.interval_no_buffer[1] = result.max;
    }

    pub fn get_interval_result(&self) -> *const f64 {
        self.interval_no_buffer.as_ptr()
    }

    pub fn refine_near(&self, x0: f64, y0: f64, radius: f64) -> Vec<f64> {
        let (x, y) = self.engine.newton_refine(x0, y0, radius);
        vec![x, y]
    }

    /// Refines a GRAPH×GRAPH crossing seed onto the simultaneous zero set of `self`
    /// and `other`. Returns the seed unchanged (not an error) on non-convergence or
    /// a tangent/rank-deficient Jacobian.
    pub fn refine_pair_near(&self, other: &WasmEvaluator, x0: f64, y0: f64, radius: f64) -> Vec<f64> {
        let (x, y) = self.engine.newton_refine_pair(&other.engine, x0, y0, radius);
        vec![x, y]
    }
}
