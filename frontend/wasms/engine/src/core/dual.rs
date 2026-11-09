#[derive(Clone, Copy)]
pub struct Dual3 {
    pub v: f64,
    pub dx: f64,
    pub dy: f64,
    pub dz: f64,
}

impl Dual3 {
    pub const ZERO: Dual3 = Dual3::constant(0.0);

    #[inline(always)]
    pub const fn constant(v: f64) -> Dual3 {
        Dual3 {
            v,
            dx: 0.0,
            dy: 0.0,
            dz: 0.0,
        }
    }

    #[inline(always)]
    pub const fn init(x: f64, y: f64, z: f64) -> (Dual3, Dual3, Dual3) {
        (
            Dual3 {
                v: x,
                dx: 1.0,
                dy: 0.0,
                dz: 0.0,
            },
            Dual3 {
                v: y,
                dx: 0.0,
                dy: 1.0,
                dz: 0.0,
            },
            Dual3 {
                v: z,
                dx: 0.0,
                dy: 0.0,
                dz: 1.0,
            },
        )
    }
}
