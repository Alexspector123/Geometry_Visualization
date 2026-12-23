use crate::core::evaluator::Engine;
use crate::core::marching_squares::{extract_leaf_segments, FLOATS_PER_SEGMENT};
use crate::core::parser::parse_expression;
use crate::core::quadtree::collect_leaves;
use crate::error::{MathError, ParseError};

const MAX_DEPTH: u32 = 16;

const FLOATS_PER_LEAF: usize = 3;

// Default config follows grid
const DEFAULT_MIN: f64 = -10.0;
const DEFAULT_SIZE: f64 = 20.0;
const DEFAULT_DEPTH: u32 = 7;

pub struct Contourer {
    engine: Engine,
    min_x: f64,
    min_y: f64,
    size: f64,
    depth: u32,
    pub segments: Vec<f32>,
    pub leaves: Vec<f32>,
    pub truncated: bool,
}

impl Contourer {
    pub fn new(expression: &str) -> Result<Self, ParseError> {
        let op = parse_expression(expression)?;
        Ok(Self {
            engine: Engine::new(op)?,
            min_x: DEFAULT_MIN,
            min_y: DEFAULT_MIN,
            size: DEFAULT_SIZE,
            depth: DEFAULT_DEPTH,
            segments: Vec::new(),
            leaves: Vec::new(),
            truncated: false,
        })
    }

    pub fn set_grid(
        &mut self,
        min_x: f64,
        min_y: f64,
        size: f64,
        depth: u32,
    ) -> Result<(), MathError> {
        if depth > MAX_DEPTH {
            return Err(MathError::DepthTooLarge {
                depth,
                max: MAX_DEPTH,
            });
        }
        self.min_x = min_x;
        self.min_y = min_y;
        self.size = size;
        self.depth = depth;
        Ok(())
    }

    pub fn solve(&mut self, max_segments: usize) -> usize {
        self.segments.clear();
        self.leaves.clear();
        self.truncated = false;

        let (quad_leaves, leaf_budget_hit) =
            collect_leaves(&self.engine, self.min_x, self.min_y, self.size, self.depth);
        self.truncated = leaf_budget_hit;

        for leaf in &quad_leaves {
            self.leaves
                .extend_from_slice(&[leaf.x as f32, leaf.y as f32, leaf.size as f32]);

            if !extract_leaf_segments(&self.engine, leaf, max_segments, &mut self.segments) {
                self.truncated = true;
                break;
            }
        }

        self.segment_count()
    }

    pub fn segment_count(&self) -> usize {
        self.segments.len() / FLOATS_PER_SEGMENT
    }

    pub fn leaf_count(&self) -> usize {
        self.leaves.len() / FLOATS_PER_LEAF
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn contourer(expr: &str) -> Contourer {
        Contourer::new(expr).unwrap()
    }

    #[test]
    fn unit_circle_segments_lie_on_the_curve() {
        let mut c = contourer("x^2 + y^2 - 1");
        c.set_grid(-2.0, -2.0, 4.0, 6).unwrap();
        let count = c.solve(usize::MAX);

        assert!(count > 0);
        assert!(!c.truncated);
        assert_eq!(c.segments.len(), count * FLOATS_PER_SEGMENT);

        // One cell is 4 / 2^6 wide -> Endpoint cannot be further than that from |p| = 1
        let tolerance = 4.0 / 64.0;
        for point in c.segments.chunks_exact(2) {
            let radius = ((point[0] * point[0] + point[1] * point[1]) as f64).sqrt();
            assert!(
                (radius - 1.0).abs() < tolerance,
                "endpoint off the unit circle: r = {radius}"
            );
        }
    }

    #[test]
    fn empty_region_returns_nothing() {
        let mut c = contourer("x^2 + y^2 - 1");
        c.set_grid(100.0, 100.0, 1.0, 6).unwrap();

        assert_eq!(c.solve(usize::MAX), 0);
        assert_eq!(c.leaf_count(), 0);
        assert!(!c.truncated);
    }

    /// Buffers are reused across calls -> Second solve must not accumulate
    #[test]
    fn solving_twice_yields_identical_output() {
        let mut c = contourer("x^2 + y^2 - 1");
        c.set_grid(-2.0, -2.0, 4.0, 5).unwrap();

        c.solve(usize::MAX);
        let (segments, leaves) = (c.segments.clone(), c.leaves.clone());

        c.solve(usize::MAX);
        assert_eq!(c.segments, segments);
        assert_eq!(c.leaves, leaves);
    }

    #[test]
    fn segment_budget_truncates() {
        let mut c = contourer("x^2 + y^2 - 1");
        c.set_grid(-2.0, -2.0, 4.0, 6).unwrap();

        assert!(c.solve(4) <= 4);
        assert!(c.truncated);
    }

    /// Hitting the leaf budget bounds how much of the curve is found; it used to
    /// skip extraction entirely, so a dense curve rendered as nothing at all
    #[test]
    fn leaf_budget_still_yields_a_partial_contour() {
        let mut c = contourer("sin(x) - cos(y)");
        c.set_grid(-14.0, -14.0, 28.0, 13).unwrap();
        let count = c.solve(usize::MAX);

        assert!(c.truncated, "expected the leaf budget to trip");
        assert!(count > 0, "a truncated contour must still render");
        assert_eq!(c.segments.len(), count * FLOATS_PER_SEGMENT);
    }

    #[test]
    fn tan_is_evaluated_as_tan() {
        let mut c = contourer("y - tan(x)");
        c.set_grid(-1.0, -1.0, 2.0, 7).unwrap();
        assert!(c.solve(usize::MAX) > 0);

        // Every endpoint must satisfy y = tan(x) to within a cell
        let tolerance = 2.0 / 128.0;
        for point in c.segments.chunks_exact(2) {
            let (x, y) = (point[0] as f64, point[1] as f64);
            assert!(
                (y - x.tan()).abs() < tolerance * 4.0,
                "endpoint off tan: ({x}, {y})"
            );
        }
    }

    #[test]
    fn depth_beyond_the_ceiling_is_rejected() {
        let mut c = contourer("x");
        assert!(c.set_grid(-1.0, -1.0, 2.0, MAX_DEPTH).is_ok());
        assert_eq!(
            c.set_grid(-1.0, -1.0, 2.0, MAX_DEPTH + 1),
            Err(MathError::DepthTooLarge {
                depth: MAX_DEPTH + 1,
                max: MAX_DEPTH
            })
        );
    }
}
