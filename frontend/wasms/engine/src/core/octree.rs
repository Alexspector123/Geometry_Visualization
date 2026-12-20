use crate::core::dual_contouring::Grid;
use crate::core::evaluator::Engine;
use crate::core::interval::Interval;

pub fn collect_leaves(
    engine: &Engine,
    grid: &Grid,
    ix: i64,
    iy: i64,
    iz: i64,
    span: i64,
    out: &mut Vec<u32>,
) {
    let low = grid.corner_position(ix, iy, iz);
    let high = grid.corner_position(ix + span, iy + span, iz + span);
    let range = engine.eval_interval(
        Interval::new(low.x, high.x),
        Interval::new(low.y, high.y),
        Interval::new(low.z, high.z),
    );
    if range.min > 0.0 || range.max < 0.0 {
        return;
    }
    if span == 1 {
        out.extend_from_slice(&[ix as u32, iy as u32, iz as u32]);
        return;
    }
    let h = span >> 1;
    for i in 0..8 {
        collect_leaves(
            engine,
            grid,
            ix + if i & 1 != 0 { h } else { 0 },
            iy + if i & 2 != 0 { h } else { 0 },
            iz + if i & 4 != 0 { h } else { 0 },
            h,
            out,
        );
    }
}
