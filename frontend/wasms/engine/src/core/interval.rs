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
        Interval::new(p1.min(p2).min(p3).min(p4), p1.max(p2).max(p3).max(p4))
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

impl std::ops::Neg for Interval {
    type Output = Self;
    #[inline]
    fn neg(self) -> Self {
        Interval::new(-self.max, -self.min)
    }
}

impl Interval {
    pub fn sin(self) -> Self {
        if self.is_empty() || (self.max - self.min >= std::f64::consts::PI * 2.0) {
            return Interval::new(-1.0, 1.0);
        }
        let half_pi = std::f64::consts::FRAC_PI_2;
        let mut low = self.min.sin().min(self.max.sin());
        let mut high = self.min.sin().max(self.max.sin());

        let start = (self.min / half_pi).ceil() as i64;
        let end = (self.max / half_pi).floor() as i64;
        for k in start..=end {
            let value = (k as f64 * half_pi).sin();
            low = low.min(value);
            high = high.max(value);
        }
        Interval::new(low, high)
    }

    pub fn cos(self) -> Self {
        if self.is_empty() || (self.max - self.min >= std::f64::consts::PI * 2.0) {
            return Interval::new(-1.0, 1.0);
        }
        let half_pi = std::f64::consts::FRAC_PI_2;
        let mut low = self.min.cos().min(self.max.cos());
        let mut high = self.min.cos().max(self.max.cos());

        let start = (self.min / half_pi).ceil() as i64;
        let end = (self.max / half_pi).floor() as i64;
        for k in start..=end {
            let value = (k as f64 * half_pi).cos();
            low = low.min(value);
            high = high.max(value);
        }
        Interval::new(low, high)
    }

    pub fn tan(self) -> Self {
        let pi = std::f64::consts::PI;
        if self.is_empty() || (self.max - self.min >= pi) {
            return Interval::new(f64::NEG_INFINITY, f64::INFINITY);
        }
        let first_pole = ((self.min / pi - 0.5).ceil() + 0.5) * pi;
        if first_pole <= self.max {
            return Interval::new(f64::NEG_INFINITY, f64::INFINITY);
        }
        Interval::new(self.min.tan(), self.max.tan())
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
        // Simplified for integer powers. Extend for fractional if needed
        let p1 = self.min.powf(power);
        let p2 = self.max.powf(power);
        if power % 2.0 == 0.0 && self.min < 0.0 && self.max > 0.0 {
            Interval::new(0.0, p1.max(p2))
        } else {
            Interval::new(p1.min(p2), p1.max(p2))
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::f64::consts::{FRAC_PI_2, FRAC_PI_3, FRAC_PI_4, TAU};

    #[test]
    fn sin_empty_interval_returns_full_range() {
        let empty = Interval::new(f64::NAN, f64::NAN);
        let res = empty.sin();
        assert_eq!(res.min, -1.0);
        assert_eq!(res.max, 1.0);
    }

    #[test]
    fn sin_narrow_range_uses_endpoints() {
        let res = Interval::new(FRAC_PI_4, FRAC_PI_3).sin();
        assert!((res.min - FRAC_PI_4.sin()).abs() < 1e-12);
        assert!((res.max - FRAC_PI_3.sin()).abs() < 1e-12);
    }

    #[test]
    fn sin_range_spanning_a_critical_point_reaches_the_peak() {
        let res = Interval::new(FRAC_PI_4, FRAC_PI_2 + FRAC_PI_4).sin();
        assert!((res.max - 1.0).abs() < 1e-12);
        assert!((res.min - FRAC_PI_4.sin()).abs() < 1e-12);
    }

    #[test]
    fn sin_full_period_is_full_range() {
        let res = Interval::new(0.0, TAU).sin();
        assert_eq!(res.min, -1.0);
        assert_eq!(res.max, 1.0);
    }

    #[test]
    fn cos_empty_interval_returns_full_range() {
        let res = Interval::new(f64::NAN, f64::NAN).cos();
        assert_eq!(res.min, -1.0);
        assert_eq!(res.max, 1.0);
    }

    #[test]
    fn cos_narrow_range_uses_endpoints() {
        let res = Interval::new(0.1, 0.2).cos();
        assert!((res.min - 0.2_f64.cos()).abs() < 1e-12);
        assert!((res.max - 0.1_f64.cos()).abs() < 1e-12);
    }

    #[test]
    fn tan_within_one_branch_uses_endpoints() {
        let res = Interval::new(0.1, 0.2).tan();
        assert!((res.min - 0.1_f64.tan()).abs() < 1e-12);
        assert!((res.max - 0.2_f64.tan()).abs() < 1e-12);
    }

    #[test]
    fn tan_spanning_a_pole_is_unbounded() {
        let res = Interval::new(FRAC_PI_4, FRAC_PI_2 + 0.1).tan();
        assert!(res.min.is_infinite() && res.min < 0.0);
        assert!(res.max.is_infinite() && res.max > 0.0);
    }

    #[test]
    fn tan_full_period_is_unbounded() {
        let res = Interval::new(0.0, TAU).tan();
        assert!(res.min.is_infinite() && res.max.is_infinite());
    }

    #[test]
    fn cos_full_period_is_full_range() {
        let res = Interval::new(0.0, TAU).cos();
        assert_eq!(res.min, -1.0);
        assert_eq!(res.max, 1.0);
    }

    #[test]
    fn div_positive_intervals_returns_tight_bounds() {
        let a = Interval::new(2.0, 6.0);
        let b = Interval::new(2.0, 4.0);
        let res = a / b;
        assert!((res.min - 0.5).abs() < 1e-12);
        assert!((res.max - 3.0).abs() < 1e-12);
    }

    #[test]
    fn div_by_negative_interval_flips_signs() {
        let a = Interval::new(2.0, 6.0);
        let b = Interval::new(-4.0, -2.0);
        let res = a / b;
        assert!((res.min - (-3.0)).abs() < 1e-12);
        assert!((res.max - (-0.5)).abs() < 1e-12);
    }

    #[test]
    fn div_mixed_numerator_by_negative_divisor() {
        let a = Interval::new(-4.0, 6.0);
        let b = Interval::new(-2.0, -1.0);
        let res = a / b;
        assert!((res.min - (-6.0)).abs() < 1e-12);
        assert!((res.max - 4.0).abs() < 1e-12);
    }

    #[test]
    fn div_touching_zero_endpoint_returns_infinite_span() {
        let a = Interval::new(1.0, 2.0);

        let right_zero = a / Interval::new(0.0, 2.0);
        assert_eq!(right_zero.min, f64::NEG_INFINITY);
        assert_eq!(right_zero.max, f64::INFINITY);

        let left_zero = a / Interval::new(-2.0, 0.0);
        assert_eq!(left_zero.min, f64::NEG_INFINITY);
        assert_eq!(left_zero.max, f64::INFINITY);

        let exact_zero = a / Interval::new(0.0, 0.0);
        assert_eq!(exact_zero.min, f64::NEG_INFINITY);
        assert_eq!(exact_zero.max, f64::INFINITY);
    }

    #[test]
    fn abs_straddling_zero_starts_at_zero_with_max_magnitude() {
        let neg_dominant = Interval::new(-5.0, 2.0).abs();
        assert_eq!(neg_dominant.min, 0.0);
        assert_eq!(neg_dominant.max, 5.0);

        let pos_dominant = Interval::new(-2.0, 5.0).abs();
        assert_eq!(pos_dominant.min, 0.0);
        assert_eq!(pos_dominant.max, 5.0);
    }
}
