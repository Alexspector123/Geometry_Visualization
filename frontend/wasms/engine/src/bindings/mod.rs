pub mod contourer;
mod error;
pub mod evaluator;
pub mod mesher;

use wasm_bindgen::prelude::*;

// Logging panic for Browser console
#[wasm_bindgen(start)]
pub fn main_js() -> Result<(), JsValue> {
    console_error_panic_hook::set_once();
    Ok(())
}

// Test FFI basic function to ensure worker can load Wasm
#[wasm_bindgen]
pub fn check_system_ready() -> bool {
    true
}
