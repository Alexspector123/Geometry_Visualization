use crate::core::ast::Op;
use crate::core::dual::Dual3;
use crate::core::interval::Interval;
use crate::error::ParseError;

const STACK_CAPACITY: usize = 64;
const MAX_NEWTON_STEPS: usize = 8;
const GRADIENT_EPS: f64 = 1e-12;
const CONVERGE_EPS: f64 = 1e-12;
const JACOBIAN_DET_EPS: f64 = 1e-12;

/// Stack almost every expression fits in
const SMALL_STACK: usize = 16;

#[inline(always)]
pub fn sign(v: f64) -> f64 {
    if v > 0.0 {
        1.0
    } else if v < 0.0 {
        -1.0
    } else {
        v
    }
}

/// Largest exponent still safe from overflowing to infinity over a plot-sized box
const SAFE_POWER: f64 = 32.0;

/// Whether `Pow` can only raise to a small, non-negative, whole power written as a literal
#[inline]
fn safe_power(previous: Option<&Op>) -> bool {
    match previous {
        Some(Op::Const(k)) => {
            k.is_finite() && *k >= 0.0 && *k <= SAFE_POWER && k.fract() == 0.0
        }
        _ => false,
    }
}

pub struct Engine {
    pub bytecode: Vec<Op>,
    /// Whether this expression can hold a pole or a jump
    /// Ensure an edge's sign flip may not be a real root
    pub pole_risk: bool,
    /// Deepest the operand stack ever gets
    pub stack_len: usize,
}

impl Engine {
    pub fn new(bytecode: Vec<Op>) -> Result<Self, ParseError> {
        let mut depth: usize = 0;
        let mut stack_len: usize = 0;
        let mut pole_risk = false;
        let mut previous: Option<&Op> = None;

        for op in &bytecode {
            let pops = match op {
                Op::Const(_) | Op::VarX | Op::VarY | Op::VarZ => 0,
                Op::Add | Op::Sub | Op::Mul | Op::Div | Op::Pow => 2,
                Op::Sin | Op::Cos | Op::Tan | Op::Abs | Op::Neg => 1,
            };
            if depth < pops {
                return Err(ParseError::StackUnderflow);
            }
            depth = depth - pops + 1;
            if depth > STACK_CAPACITY {
                return Err(ParseError::StackOverflow {
                    max: STACK_CAPACITY,
                });
            }
            stack_len = stack_len.max(depth);

            pole_risk |= match op {
                Op::Div | Op::Tan => true,
                Op::Pow => !safe_power(previous),
                _ => false,
            };
            previous = Some(op);
        }

        Ok(Self {
            bytecode,
            pole_risk,
            stack_len,
        })
    }

    #[inline(always)]
    pub fn eval_f64(&self, x: f64, y: f64, z: f64) -> f64 {
        if self.stack_len <= SMALL_STACK {
            self.eval_f64_n::<SMALL_STACK>(x, y, z)
        } else {
            self.eval_f64_n::<STACK_CAPACITY>(x, y, z)
        }
    }

    #[inline(always)]
    pub fn eval_interval(&self, x: Interval, y: Interval, z: Interval) -> Interval {
        if self.stack_len <= SMALL_STACK {
            self.eval_interval_n::<SMALL_STACK>(x, y, z)
        } else {
            self.eval_interval_n::<STACK_CAPACITY>(x, y, z)
        }
    }

    #[inline(always)]
    pub fn eval_dual(&self, x: Dual3, y: Dual3, z: Dual3) -> Dual3 {
        if self.stack_len <= SMALL_STACK {
            self.eval_dual_n::<SMALL_STACK>(x, y, z)
        } else {
            self.eval_dual_n::<STACK_CAPACITY>(x, y, z)
        }
    }

    #[inline(always)]
    fn eval_f64_n<const N: usize>(&self, x: f64, y: f64, z: f64) -> f64 {
        let mut stack = [0.0_f64; N];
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
                Op::Tan => {
                    stack[sp - 1] = stack[sp - 1].tan();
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
    fn eval_interval_n<const N: usize>(&self, x: Interval, y: Interval, z: Interval) -> Interval {
        let mut stack = [Interval::new(0.0, 0.0); N];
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
                Op::Tan => {
                    stack[sp - 1] = stack[sp - 1].tan();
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

    // Chain rule
    #[inline(always)]
    fn eval_dual_n<const N: usize>(&self, x: Dual3, y: Dual3, z: Dual3) -> Dual3 {
        let mut stack = [Dual3::ZERO; N];
        let mut sp: usize = 0;

        for op in &self.bytecode {
            match *op {
                Op::Const(v) => {
                    stack[sp] = Dual3::constant(v);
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
                    let a = &stack[sp - 1];
                    let b = &stack[sp];
                    stack[sp - 1] = Dual3 {
                        v: a.v + b.v,
                        dx: a.dx + b.dx,
                        dy: a.dy + b.dy,
                        dz: a.dz + b.dz,
                    };
                }
                Op::Sub => {
                    sp -= 1;
                    let a = &stack[sp - 1];
                    let b = &stack[sp];
                    stack[sp - 1] = Dual3 {
                        v: a.v - b.v,
                        dx: a.dx - b.dx,
                        dy: a.dy - b.dy,
                        dz: a.dz - b.dz,
                    };
                }
                Op::Mul => {
                    sp -= 1;
                    let a = &stack[sp - 1];
                    let b = &stack[sp];
                    stack[sp - 1] = Dual3 {
                        v: a.v * b.v,
                        dx: a.dx * b.v + a.v * b.dx,
                        dy: a.dy * b.v + a.v * b.dy,
                        dz: a.dz * b.v + a.v * b.dz,
                    };
                }
                Op::Div => {
                    sp -= 1;
                    let a = &stack[sp - 1];
                    let b = &stack[sp];
                    stack[sp - 1] = Dual3 {
                        v: a.v / b.v,
                        dx: (a.dx * b.v - a.v * b.dx) / (b.v * b.v),
                        dy: (a.dy * b.v - a.v * b.dy) / (b.v * b.v),
                        dz: (a.dz * b.v - a.v * b.dz) / (b.v * b.v),
                    };
                }
                Op::Pow => {
                    sp -= 1;
                    let a = &stack[sp - 1];
                    let b = &stack[sp];
                    let v_new = a.v.powf(b.v);
                    let d_exponent = if a.v > 0.0 { v_new * a.v.ln() } else { 0.0 };
                    // At a.v == 0 the true derivative is 1 for b == 1, 0 for b > 1, and infinite for 0 < b < 1 (sqrt at the origin)
                    let d_base = if a.v != 0.0 {
                        b.v * a.v.powf(b.v - 1.0)
                    } else if b.v == 1.0 {
                        1.0
                    } else {
                        0.0
                    };
                    stack[sp - 1] = Dual3 {
                        v: v_new,
                        dx: d_exponent * b.dx + d_base * a.dx,
                        dy: d_exponent * b.dy + d_base * a.dy,
                        dz: d_exponent * b.dz + d_base * a.dz,
                    };
                }
                Op::Sin => {
                    let a = &stack[sp - 1];
                    let cos_v = a.v.cos();
                    stack[sp - 1] = Dual3 {
                        v: a.v.sin(),
                        dx: cos_v * a.dx,
                        dy: cos_v * a.dy,
                        dz: cos_v * a.dz,
                    };
                }
                Op::Cos => {
                    let a = &stack[sp - 1];
                    let sin_v = a.v.sin();
                    stack[sp - 1] = Dual3 {
                        v: a.v.cos(),
                        dx: -sin_v * a.dx,
                        dy: -sin_v * a.dy,
                        dz: -sin_v * a.dz,
                    };
                }
                Op::Tan => {
                    let a = &stack[sp - 1];
                    let tan_v = a.v.tan();
                    // d/du tan(u) = sec^2(u) = 1 + tan^2(u)
                    let sec_sq = 1.0 + tan_v * tan_v;
                    stack[sp - 1] = Dual3 {
                        v: tan_v,
                        dx: sec_sq * a.dx,
                        dy: sec_sq * a.dy,
                        dz: sec_sq * a.dz,
                    };
                }
                Op::Abs => {
                    let a = &stack[sp - 1];
                    let sign_v = sign(a.v);
                    stack[sp - 1] = Dual3 {
                        v: a.v.abs(),
                        dx: sign_v * a.dx,
                        dy: sign_v * a.dy,
                        dz: sign_v * a.dz,
                    };
                }
                Op::Neg => {
                    let a = &stack[sp - 1];
                    stack[sp - 1] = Dual3 {
                        v: -a.v,
                        dx: -a.dx,
                        dy: -a.dy,
                        dz: -a.dz,
                    };
                }
            }
        }
        if sp > 0 {
            stack[sp - 1]
        } else {
            Dual3::ZERO
        }
    }

    /// Refine a single equation using Newton's method
    pub fn newton_refine(&self, x0: f64, y0: f64, z0: Option<f64>, radius: f64) -> (f64, f64, f64) {
        let mut x = x0;
        let mut y = y0;
        let mut z = z0.unwrap_or(0.0);

        for _ in 0..MAX_NEWTON_STEPS {
            let (dx, dy, dz) = Dual3::init(x, y, z);
            let result = self.eval_dual(dx, dy, dz);
            let grad_sq = result.dx * result.dx + result.dy * result.dy + result.dz * result.dz;
            if grad_sq < GRADIENT_EPS {
                return (x0, y0, z0.unwrap_or(0.0));
            }

            let step = result.v / grad_sq;
            let nx = x - step * result.dx;
            let ny = y - step * result.dy;
            let nz = z - step * result.dz;

            if (nx - x0).hypot(ny - y0).hypot(nz - z0.unwrap_or(0.0)) > radius {
                return (x0, y0, z0.unwrap_or(0.0));
            }

            let moved = (nx - x).hypot(ny - y).hypot(nz - z);
            x = nx;
            y = ny;
            z= nz;
            if moved < CONVERGE_EPS {
                return (x, y, z);
            }
        }

        (x0, y0, z0.unwrap_or(0.0))
    }

    pub fn newton_refine_pair(
        &self,
        other: &Engine,
        x0: f64,
        y0: f64,
        z0: Option<f64>,
        radius: f64,
    ) -> (f64, f64, f64) {
        let mut x = x0;
        let mut y = y0;
        let mut z = z0.unwrap_or(0.0);

        for _ in 0..MAX_NEWTON_STEPS {
            let (dx, dy, dz) = Dual3::init(x, y, z);
            let f = self.eval_dual(dx, dy, dz);
            let g = other.eval_dual(dx, dy, dz);

            // Gram matrix of the 2x3 Jacobian (J * J^T)
            let m00 = f.dx * f.dx + f.dy * f.dy + f.dz * f.dz;
            let m01 = f.dx * g.dx + f.dy * g.dy + f.dz * g.dz;
            let m11 = g.dx * g.dx + g.dy * g.dy + g.dz * g.dz;
            let det = m00 * m11 - m01 * m01;

            if det.abs() < JACOBIAN_DET_EPS {
                return (x0, y0, z0.unwrap_or(0.0));
            }

            let lambda0 = (m11 * f.v - m01 * g.v) / det;
            let lambda1 = (m00 * g.v - m01 * f.v) / det;

            let nx = x - (lambda0 * f.dx + lambda1 * g.dx);
            let ny = y - (lambda0 * f.dy + lambda1 * g.dy);
            let nz = z - (lambda0 * f.dz + lambda1 * g.dz);

            if (nx - x0).hypot(ny - y0).hypot(nz - z0.unwrap_or(0.0)) > radius {
                return (x0, y0, z0.unwrap_or(0.0));
            }

            let moved = (nx - x).hypot(ny - y).hypot(nz - z);
            x = nx;
            y = ny;
            z = nz;
            if moved < CONVERGE_EPS {
                return (x, y, z);
            }
        }

        (x0, y0, z0.unwrap_or(0.0))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::parser::parse_expression;

    fn engine(expr: &str) -> Result<Engine, ParseError> {
        Engine::new(parse_expression(expr).unwrap())
    }

    #[test]
    fn missing_operand_is_rejected() {
        assert_eq!(engine("x +").err(), Some(ParseError::StackUnderflow));
        assert_eq!(engine("sin").err(), Some(ParseError::StackUnderflow));
    }

    #[test]
    fn unary_minus_is_accepted() {
        assert_eq!(parse_expression("-x").unwrap(), vec![Op::VarX, Op::Neg]);
        assert!(engine("-x").is_ok());
        assert_eq!(engine("-x").unwrap().eval_f64(3.0, 0.0, 0.0), -3.0);
    }

    #[test]
    fn stack_overflow_is_rejected() {
        let n = STACK_CAPACITY;
        let expr = format!("{}x{}", "x+(".repeat(n), ")".repeat(n));
        assert_eq!(
            engine(&expr).err(),
            Some(ParseError::StackOverflow {
                max: STACK_CAPACITY
            })
        );
        assert!(engine("x^2 + y^2 + z^2 - 16").is_ok());
    }

    #[test]
    fn newton_refine_converges_on_circle() {
        let e = engine("x^2 + y^2 - 4").unwrap();
        let (x, y, z) = e.newton_refine(2.1, 0.1, None, 1.0);
        assert!(((x * x + y * y + z*z).sqrt() - 2.0).abs() < 1e-9);
    }

    #[test]
    fn newton_refine_converges_on_sphere_in_3d() {
        let e = engine("x^2 + y^2 + z^2 - 4").unwrap();
        let (x, y, z) = e.newton_refine(1.1, 1.1, Some(1.1), 1.0);
        assert!(((x * x + y * y + z * z).sqrt() - 2.0).abs() < 1e-9);
    }

    #[test]
    fn newton_refine_rejects_runaway_step() {
        let e = engine("x^3").unwrap();
        let (x, y, z) = e.newton_refine(0.5, 0.0, None, 0.1);
        assert_eq!((x, y, z), (0.5, 0.0, 0.0));
    }

    #[test]
    fn newton_refine_returns_input_unchanged_on_flat_gradient() {
        let e = engine("1").unwrap();
        let (x, y, z) = e.newton_refine(3.0, -5.0, Some(10.0), 10.0);
        assert_eq!((x, y, z), (3.0, -5.0, 10.0));
    }

    #[test]
    fn newton_refine_stays_finite_near_a_pole() {
        let e = engine("1 / x").unwrap();
        let (x, y, z) = e.newton_refine(0.01, 0.0, None, 1.0);
        assert!(x.is_finite() && y.is_finite() && z.is_finite());
    }

    #[test]
    fn newton_refine_pair_converges_on_two_circles() {
        let f = engine("x^2 + y^2 - 4").unwrap();
        let g = engine("(x - 3)^2 + y^2 - 4").unwrap();
        let (x, y, z) = f.newton_refine_pair(&g, 1.4, 1.2, Some(1.0), 1.0);
        assert!((x - 1.5).abs() < 1e-9);
        assert!((y - 1.75_f64.sqrt()).abs() < 1e-9);
        assert_eq!(z, 1.0);
    }

    #[test]
    fn newton_refine_pair_converges_in_3d_on_sphere_and_plane() {
        let f = engine("x^2 + y^2 + z^2 - 4").unwrap();
        let g = engine("z - 1").unwrap();
        let (x, y, z) = f.newton_refine_pair(&g, 1.6, 0.9, Some(1.3), 2.0);
        assert!((z - 1.0).abs() < 1e-9);
        assert!((x * x + y * y + z * z - 4.0).abs() < 1e-9);
    }

    #[test]
    fn newton_refine_pair_rejects_runaway_step() {
        let f = engine("x^2 + y^2 - 4").unwrap();
        let g = engine("(x - 3)^2 + y^2 - 4").unwrap();
        let (x, y, z) = f.newton_refine_pair(&g, 1.4, 1.2, Some(0.5), 1e-6);
        assert_eq!((x, y, z), (1.4, 1.2, 0.5));
    }

    #[test]
    fn newton_refine_pair_returns_input_unchanged_on_tangency() {
        let f = engine("x^2 + y^2 - 4").unwrap();
        let g = engine("(x - 4)^2 + y^2 - 4").unwrap();
        let (x, y, z) = f.newton_refine_pair(&g, 2.0, 0.0, Some(1.0), 2.0);
        assert_eq!((x, y, z), (2.0, 0.0, 1.0));
    }
}
