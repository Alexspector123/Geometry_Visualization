use crate::core::evaluator::Engine;
use crate::core::interval::Interval;

const MAX_LEAVES: usize = 100_000;

pub struct QuadNode {
    pub x: f64,
    pub y: f64,
    pub size: f64,
}

pub fn collect_leaves(
    engine: &Engine,
    x: f64,
    y: f64,
    size: f64,
    target_depth: u32,
) -> (Vec<QuadNode>, bool) {
    let mut leaves = Vec::new();
    let mut truncated = false;
    subdivide(
        engine,
        x,
        y,
        size,
        0,
        target_depth,
        MAX_LEAVES,
        &mut leaves,
        &mut truncated,
    );
    (leaves, truncated)
}

fn subdivide(
    engine: &Engine,
    x: f64,
    y: f64,
    size: f64,
    depth: u32,
    target_depth: u32,
    max_leaves: usize,
    leaves: &mut Vec<QuadNode>,
    truncated: &mut bool,
) {
    if *truncated {
        return;
    }

    let range = engine.eval_interval(
        Interval::new(x, x + size),
        Interval::new(y, y + size),
        Interval::new(0.0, 0.0),
    );

    if range.min > 0.0 || range.max < 0.0 {
        return;
    }

    if depth >= target_depth {
        if leaves.len() >= max_leaves {
            *truncated = true;
            return;
        }
        leaves.push(QuadNode { x, y, size });
        return;
    }

    let half_size = size * 0.5;
    let next_depth = depth + 1;

    subdivide(
        engine,
        x,
        y,
        half_size,
        next_depth,
        target_depth,
        max_leaves,
        leaves,
        truncated,
    );
    subdivide(
        engine,
        x + half_size,
        y,
        half_size,
        next_depth,
        target_depth,
        max_leaves,
        leaves,
        truncated,
    );
    subdivide(
        engine,
        x,
        y + half_size,
        half_size,
        next_depth,
        target_depth,
        max_leaves,
        leaves,
        truncated,
    );
    subdivide(
        engine,
        x + half_size,
        y + half_size,
        half_size,
        next_depth,
        target_depth,
        max_leaves,
        leaves,
        truncated,
    );
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::parser::parse_expression;

    fn engine(expr: &str) -> Engine {
        Engine::new(parse_expression(expr).unwrap()).unwrap()
    }

    fn bound_of(engine: &Engine, leaf: &QuadNode) -> Interval {
        engine.eval_interval(
            Interval::new(leaf.x, leaf.x + leaf.size),
            Interval::new(leaf.y, leaf.y + leaf.size),
            Interval::new(0.0, 0.0),
        )
    }

    #[test]
    fn no_zero_crossing_yields_no_leaves() {
        let (leaves, truncated) = collect_leaves(&engine("x^2 + y^2 + 1"), -2.0, -2.0, 4.0, 5);
        assert!(leaves.is_empty());
        assert!(!truncated);
    }

    #[test]
    fn every_leaf_bound_straddles_zero() {
        let e = engine("x^2 + y^2 - 1");
        let (leaves, truncated) = collect_leaves(&e, -2.0, -2.0, 4.0, 5);
        assert!(!leaves.is_empty());
        assert!(!truncated);
        
        for leaf in &leaves {
            let range = bound_of(&e, leaf);
            assert!(
                range.min <= 0.0 && range.max >= 0.0,
                "leaf at ({}, {}) does not straddle zero",
                leaf.x,
                leaf.y
            );
        }
    }

    #[test]
    fn depth_zero_yields_the_root_cell() {
        let (leaves, _) = collect_leaves(&engine("x^2 + y^2 - 1"), -2.0, -2.0, 4.0, 0);
        assert_eq!(leaves.len(), 1);
        assert_eq!(leaves[0].size, 4.0);
    }

    #[test]
    fn degenerate_bound_is_subdivided_not_pruned() {
        let e = engine("0 * (1 / x)");
        let root = QuadNode {
            x: -1.0,
            y: -1.0,
            size: 2.0,
        };
        assert!(
            bound_of(&e, &root).is_empty(),
            "expected a degenerate bound for this expression"
        );

        let (leaves, _) = collect_leaves(&e, root.x, root.y, root.size, 2);
        assert!(
            !leaves.is_empty(),
            "a degenerate bound was pruned, dropping geometry"
        );
    }

    #[test]
    fn leaf_budget_is_a_hard_ceiling() {
        let e = engine("x^2 + y^2 - 1");
        let mut leaves = Vec::new();
        let mut truncated = false;
        subdivide(&e, -2.0, -2.0, 4.0, 0, 6, 8, &mut leaves, &mut truncated);

        assert!(truncated);
        assert_eq!(leaves.len(), 8);
    }
}
