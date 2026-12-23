#[derive(Debug, Clone, PartialEq, Copy)]
pub enum Op {
    Const(f64),
    VarX,
    VarY,
    VarZ,
    Add,
    Sub,
    Mul,
    Div,
    Pow,
    Sin,
    Cos,
    Tan,
    Abs,
    Neg,
}
