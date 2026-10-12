#[repr(C)]
#[derive(Clone, Copy, Debug)]

pub struct Interval {
    pub min: f64,
    pub max: f64,
}

impl Interval {
    #[inline(always)]
    pub fn new(min: f64, max: f64) -> Self {
        Self { min, max }
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.min > self.max || self.min.is_nan() || self.max.is_nan()
    }
}

// Operator
// Sum
impl std::ops::Add for Interval {
    type Output = Self;
    #[inline]
    fn add(self, rhs: Self) -> Self {
        Interval::new(self.min + rhs.min, self.max + rhs.max)
    }
}

// Sub
impl std::ops::Sub for Interval {
    type Output = Self;
    #[inline]
    fn sub(self, rhs: Self) -> Self {
        Interval::new(self.min - rhs.max, self.max - rhs.min)
    }
}

// Multiply
impl std::ops::Mul for Interval {
    type Output = Self;
    #[inline]
    fn mul(self, rhs: Self) -> Self {
        let p1 = self.min * rhs.min;
        let p2 = self.min * rhs.max;
        let p3 = self.max * rhs.min;
        let p4 = self.max * rhs.max;
        Interval::new(
            p1.min(p2).min(p3).min(p4),
            p1.max(p2).max(p3).max(p4),
        )
    }
}

// Divide
impl std::ops::Div for Interval {
    type Output = Self;
    #[inline]
    fn div(self, rhs: Self) -> Self {
        if rhs.min <= 0.0 && rhs.max >= 0.0 {
            // Straddles zero: Return infinite span to trigger Phase 1's max depth or spread check
            Interval::new(f64::NEG_INFINITY, f64::INFINITY)
        } else {
            self * Interval::new(1.0 / rhs.max, 1.0 / rhs.min)
        }
    }
}

impl Interval {
    pub fn sin(self) -> Self {
        if self.max - self.min >= std::f64::consts::PI * 2.0 {
            return Interval::new(-1.0, 1.0);
        }
        // Simplified boundary check for PoC. In production, check derivatives for exact min/max bounds.
        Interval::new(-1.0, 1.0) 
    }

    pub fn cos(self) -> Self {
        if self.max - self.min >= std::f64::consts::PI * 2.0 {
            return Interval::new(-1.0, 1.0);
        }
        Interval::new(-1.0, 1.0)
    }

    pub fn abs(self) -> Self {
        if self.min >= 0.0 {
            self
        } else if self.max <= 0.0 {
            Interval::new(-self.max, -self.min)
        } else {
            Interval::new(0.0, (-self.min).max(self.max))
        }
    }
    
    pub fn pow(self, power: f64) -> Self {
        // Simplified for integer powers. Extend for fractional if needed.
        let p1 = self.min.powf(power);
        let p2 = self.max.powf(power);
        if power % 2.0 == 0.0 && self.min < 0.0 && self.max > 0.0 {
            Interval::new(0.0, p1.max(p2))
        } else {
            Interval::new(p1.min(p2), p1.max(p2))
        }
    }
}