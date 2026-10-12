pub mod ast;
pub mod interval;
pub mod evaluator;
pub mod parser;

use wasm_bindgen::prelude::*;
use crate::interval::Interval;
use crate::evaluator::Engine;
use crate::parser::parse_expression;

// Logging panic for Browser console
#[wasm_bindgen(start)]
pub fn main_js() -> Result<(), JsValue> {
    console_error_panic_hook::set_once();
    Ok(())
}

#[wasm_bindgen]
pub struct WasmEvaluator {
    engine: Engine,
    interval_no_buffer: [f64; 2],
}

#[wasm_bindgen]
impl WasmEvaluator {
    #[wasm_bindgen(constructor)]
    pub fn new(expression: &str) -> Result<WasmEvaluator, JsValue> {
        let bytecode = parse_expression(expression).map_err(|e| JsValue::from_str(&e.to_string()))?;
        Ok(WasmEvaluator {
            engine: Engine::new(bytecode),
            interval_no_buffer: [0.0; 2],
        })
    }

    pub fn eval_point(&self, x: f64, y: f64, z: f64) -> f64 {
        self.engine.eval_f64(x, y, z)
    }

    // Evaluate Interval and store the result in interval_no_buffer
    pub fn eval_interval(&mut self, min_x: f64, max_x: f64, min_y: f64, max_y: f64, min_z: f64, max_z: f64) {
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
}

// Test FFI basic function to ensure worker can load Wasm
#[wasm_bindgen]
pub fn check_system_ready() -> bool {
    true
}