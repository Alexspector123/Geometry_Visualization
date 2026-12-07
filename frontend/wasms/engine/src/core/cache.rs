/// Per-chunk caches keyed by integer grid keys: voxel corners, edge intersections, cells, emitted edges
/// Cleared (capacity kept) on every chunk, so steady-state meshing does not allocate
use std::collections::{HashMap, HashSet};
use std::hash::{BuildHasherDefault, Hasher};

use crate::core::dual_contouring::Grid;
use crate::core::evaluator::Engine;
use crate::core::qef::Intersection;

/// Multiplicative hasher for u64 grid keys
/// SipHash is ~5x slower and DoS resistance is irrelevant
#[derive(Default)]
pub struct KeyHasher(u64);

impl Hasher for KeyHasher {
    #[inline]
    fn write(&mut self, bytes: &[u8]) {
        for &bit in bytes {
            self.write_u64(bit as u64);
        }
    }
    #[inline]
    fn write_u64(&mut self, n: u64) {
        self.0 = (self.0.rotate_left(5) ^ n).wrapping_mul(0x517c_c1b7_2722_0a95);
    }
    #[inline]
    fn finish(&self) -> u64 {
        self.0
    }
}

pub type KeyMap<V> = HashMap<u64, V, BuildHasherDefault<KeyHasher>>;
pub type KeySet = HashSet<u64, BuildHasherDefault<KeyHasher>>;

#[derive(Clone, Copy)]
pub struct Cell {
    pub v_base: i32,
    pub live: u8,
    pub mask: u8,
    pub polarity: u8,
}

pub const EMPTY_CELL: Cell = Cell {
    v_base: -1,
    live: 0,
    mask: 0,
    polarity: 0,
};

impl Cell {
    #[inline(always)]
    pub fn v_idx(&self, component: u8) -> i32 {
        if self.v_base < 0 || (self.live & (1 << component)) == 0 {
            return -1;
        }
        self.v_base + (self.live & ((1 << component) - 1)).count_ones() as i32
    }
    pub fn is_empty(&self) -> bool {
        self.live == 0
    }
}

#[derive(Default)]
pub struct ChunkCache {
    corners: KeyMap<f64>,
    /// Edge key (`grid_key * 3 + axis`) -> intersection
    /// Root-finding runs once per edge per chunk
    pub edges: KeyMap<Option<Intersection>>,
    pub cells: KeyMap<Cell>,
    pub emitted_edges: KeySet,
}

impl ChunkCache {
    pub fn clear(&mut self) {
        self.corners.clear();
        self.edges.clear();
        self.cells.clear();
        self.emitted_edges.clear();
    }

    /// Voxel corner value, evaluated once per chunk and shared by all 8 adjacent cells
    pub fn corner_value(&mut self, engine: &Engine, grid: &Grid, ix: i64, iy: i64, iz: i64) -> f64 {
        let key = grid.grid_key(ix, iy, iz);
        if let Some(&v) = self.corners.get(&key) {
            return v;
        }
        let position = grid.corner_position(ix, iy, iz);
        let value = engine.eval_f64(position.x, position.y, position.z);
        self.corners.insert(key, value);
        value
    }
}
