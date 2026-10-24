use crate::ast::Op;
use crate::interval::Interval;

const STACK_CAPACITY: usize = 64;

pub struct Engine {
    pub bytecode: Vec<Op>,
}

impl Engine {
    pub fn new(bytecode: Vec<Op>) -> Self {
        Self { bytecode }
    }

    #[inline(always)]
    pub fn eval_f64(&self, x: f64, y: f64, z: f64) -> f64 {
        let mut stack = [0.0_f64; STACK_CAPACITY];
        let mut sp: usize = 0;

        for op in &self.bytecode {
            match *op {
                Op::Const(v) => {
                    stack[sp] = v;
                    sp += 1;
                }
                Op::VarX => {
                    stack[sp] = x;
                    sp += 1;
                }
                Op::VarY => {
                    stack[sp] = y;
                    sp += 1;
                }
                Op::VarZ => {
                    stack[sp] = z;
                    sp += 1;
                }
                Op::Add => {
                    sp -= 1;
                    stack[sp - 1] += stack[sp];
                }
                Op::Sub => {
                    sp -= 1;
                    stack[sp - 1] -= stack[sp];
                }
                Op::Mul => {
                    sp -= 1;
                    stack[sp - 1] *= stack[sp];
                }
                Op::Div => {
                    sp -= 1;
                    stack[sp - 1] /= stack[sp];
                }
                Op::Pow => {
                    sp -= 1;
                    stack[sp - 1] = stack[sp - 1].powf(stack[sp]);
                }
                Op::Sin => {
                    stack[sp - 1] = stack[sp - 1].sin();
                }
                Op::Cos => {
                    stack[sp - 1] = stack[sp - 1].cos();
                }
                Op::Abs => {
                    stack[sp - 1] = stack[sp - 1].abs();
                }
                Op::Neg => {
                    stack[sp - 1] = -stack[sp - 1];
                }
            }
        }
        if sp > 0 {
            stack[sp - 1]
        } else {
            0.0
        }
    }

    #[inline(always)]
    pub fn eval_interval(&self, x: Interval, y: Interval, z: Interval) -> Interval {
        let mut stack = [Interval::new(0.0, 0.0); STACK_CAPACITY];
        let mut sp: usize = 0;

        for op in &self.bytecode {
            match *op {
                Op::Const(v) => {
                    stack[sp] = Interval::new(v, v);
                    sp += 1;
                }
                Op::VarX => {
                    stack[sp] = x;
                    sp += 1;
                }
                Op::VarY => {
                    stack[sp] = y;
                    sp += 1;
                }
                Op::VarZ => {
                    stack[sp] = z;
                    sp += 1;
                }
                Op::Add => {
                    sp -= 1;
                    stack[sp - 1] = stack[sp - 1] + stack[sp];
                }
                Op::Sub => {
                    sp -= 1;
                    stack[sp - 1] = stack[sp - 1] - stack[sp];
                }
                Op::Mul => {
                    sp -= 1;
                    stack[sp - 1] = stack[sp - 1] * stack[sp];
                }
                Op::Div => {
                    sp -= 1;
                    stack[sp - 1] = stack[sp - 1] / stack[sp];
                }
                Op::Pow => {
                    sp -= 1;
                    stack[sp - 1] = stack[sp - 1].pow(stack[sp].min);
                }
                Op::Sin => {
                    stack[sp - 1] = stack[sp - 1].sin();
                }
                Op::Cos => {
                    stack[sp - 1] = stack[sp - 1].cos();
                }
                Op::Abs => {
                    stack[sp - 1] = stack[sp - 1].abs();
                }
                Op::Neg => {
                    stack[sp - 1] = stack[sp - 1] * Interval::new(-1.0, -1.0);
                }
            }
        }
        if sp > 0 {
            stack[sp - 1]
        } else {
            Interval::new(0.0, 0.0)
        }
    }
}
