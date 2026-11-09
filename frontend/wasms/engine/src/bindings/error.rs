use wasm_bindgen::JsValue;

use crate::error::{MathError, ParseError};

impl From<ParseError> for JsValue {
    fn from(err: ParseError) -> Self {
        JsValue::from_str(&err.to_string())
    }
}

impl From<MathError> for JsValue {
    fn from(err: MathError) -> Self {
        JsValue::from_str(&err.to_string())
    }
}
