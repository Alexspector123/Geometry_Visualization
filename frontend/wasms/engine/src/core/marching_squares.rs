use crate::core::evaluator::Engine;
use crate::core::quadtree::QuadNode;

pub(crate) const FLOATS_PER_SEGMENT: usize = 4;

#[inline]
fn lerp_2d(x1: f64, y1: f64, v1: f64, x2: f64, y2: f64, v2: f64) -> (f32, f32) {
    let diff = v2 - v1;
    if diff.abs() < 1e-10 {
        return (((x1 + x2) * 0.5) as f32, ((y1 + y2) * 0.5) as f32);
    }
    let t = -v1 / diff;
    ((x1 + t * (x2 - x1)) as f32, (y1 + t * (y2 - y1)) as f32)
}

pub fn extract_cell_segments(
    values: [f64; 4],
    x: f64,
    y: f64,
    size: f64,
    max_segments: usize,
    segments: &mut Vec<f32>,
) -> bool {
    let [v0, v1, v2, v3] = values;

    if !v0.is_finite() || !v1.is_finite() || !v2.is_finite() || !v3.is_finite() {
        return true;
    }

    let mut mask = 0u8;
    if v0 <= 0.0 {
        mask |= 1;
    } // Bottom - Left
    if v1 <= 0.0 {
        mask |= 2;
    } // Bottom - Right
    if v2 <= 0.0 {
        mask |= 4;
    } // Top - Right
    if v3 <= 0.0 {
        mask |= 8;
    } // Top - Left

    if mask == 0 || mask == 15 {
        return true;
    }

    let x1 = x + size;
    let y1 = y + size;

    let edge_point = |edge: u8| -> (f32, f32) {
        match edge {
            0 => lerp_2d(x, y, v0, x1, y, v1),
            1 => lerp_2d(x1, y, v1, x1, y1, v2),
            2 => lerp_2d(x1, y1, v2, x, y1, v3),
            _ => lerp_2d(x, y1, v3, x, y, v0),
        }
    };

    // Table
    let edges: &[u8] = match mask {
        1 | 14 => &[0, 3],
        2 | 13 => &[0, 1],
        3 | 12 => &[3, 1],
        4 | 11 => &[1, 2],
        5 => &[0, 3, 1, 2],
        6 | 9 => &[0, 2],
        7 | 8 => &[3, 2],
        10 => &[0, 1, 2, 3],
        _ => &[],
    };

    if (segments.len() / FLOATS_PER_SEGMENT + edges.len() / 2) > max_segments {
        return false;
    }

    for pair in edges.chunks_exact(2) {
        let (ax, ay) = edge_point(pair[0]);
        let (bx, by) = edge_point(pair[1]);
        segments.extend_from_slice(&[ax, ay, bx, by]);
    }

    true
}

pub fn extract_leaf_segments(
    engine: &Engine,
    node: &QuadNode,
    max_segments: usize,
    segments: &mut Vec<f32>,
) -> bool {
    let x0 = node.x;
    let y0 = node.y;
    let x1 = x0 + node.size;
    let y1 = y0 + node.size;

    let v0 = engine.eval_f64(x0, y0, 0.0); // Bottom - Left
    let v1 = engine.eval_f64(x1, y0, 0.0); // Bottom - Right
    let v2 = engine.eval_f64(x1, y1, 0.0); // Top - Right
    let v3 = engine.eval_f64(x0, y1, 0.0); // Top - Left

    extract_cell_segments([v0, v1, v2, v3], x0, y0, node.size, max_segments, segments)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn segments_for(values: [f64; 4]) -> Vec<f32> {
        let mut segments = Vec::new();
        assert!(extract_cell_segments(
            values,
            0.0,
            0.0,
            1.0,
            usize::MAX,
            &mut segments
        ));
        segments
    }

    #[test]
    fn same_sign_corner_returns_nothing() {
        assert!(segments_for([1.0, 1.0, 1.0, 1.0]).is_empty());
        assert!(segments_for([-1.0, -1.0, -1.0, -1.0]).is_empty());
    }

    /// A single corner on the far side of the contour cuts one segment
    #[test]
    fn one_corner_crossing_creates_one_segment() {
        for mask in 0..4 {
            let mut values = [1.0; 4];
            values[mask] = -1.0;
            assert_eq!(
                segments_for(values).len(),
                FLOATS_PER_SEGMENT,
                "corner {mask} should cut exactly one segment"
            );
        }
    }

    /// The ambiguous saddles are the masks that create two segments
    #[test]
    fn saddles_create_two_segments() {
        assert_eq!(
            segments_for([-1.0, 1.0, -1.0, 1.0]).len(),
            2 * FLOATS_PER_SEGMENT
        );
        assert_eq!(
            segments_for([1.0, -1.0, 1.0, -1.0]).len(),
            2 * FLOATS_PER_SEGMENT
        );
    }

    ///  `v <= 0.0` mask
    #[test]
    fn zero_corner_counts_as_inside() {
        assert!(segments_for([0.0, 0.0, 0.0, 0.0]).is_empty());
        assert_eq!(segments_for([0.0, 1.0, 1.0, 1.0]).len(), FLOATS_PER_SEGMENT);
    }

    #[test]
    fn degenerate_edge_uses_the_midpoint() {
        let (x, y) = lerp_2d(0.0, 0.0, 1.0, 2.0, 0.0, 1.0);
        assert_eq!((x, y), (1.0, 0.0));
    }

    #[test]
    fn infinite_corner_is_skipped_without_truncating() {
        let mut segments = Vec::new();
        assert!(extract_cell_segments(
            [f64::NAN, 1.0, -1.0, 1.0],
            0.0,
            0.0,
            1.0,
            usize::MAX,
            &mut segments
        ));
        assert!(segments.is_empty());

        segments.clear();
        assert!(extract_cell_segments(
            [f64::INFINITY, 1.0, -1.0, 1.0],
            0.0,
            0.0,
            1.0,
            usize::MAX,
            &mut segments
        ));
        assert!(segments.is_empty());
    }

    #[test]
    fn budget_rejects_a_cell_it_cannot_fit_whole() {
        let mut segments = Vec::new();
        assert!(!extract_cell_segments(
            [-1.0, 1.0, -1.0, 1.0],
            0.0,
            0.0,
            1.0,
            1,
            &mut segments
        ));
        assert!(segments.is_empty());
    }
}
