use crate::core::cache::{Cell, ChunkCache, EMPTY_CELL};
use crate::core::dual::Dual3;
use crate::core::evaluator::{sign, Engine};
use crate::core::octree::collect_leaves;
use crate::core::qef::{solve_qef, Intersection, Vec3};
use crate::core::topology::{local_edge, topo_cell, TOPO_CELL};
use crate::error::MathError;

const CELL_EDGES: [(usize, usize, usize); 12] = [
    (0, 1, 0),
    (2, 3, 0),
    (4, 5, 0),
    (6, 7, 0),
    (0, 2, 1),
    (1, 3, 1),
    (4, 6, 1),
    (5, 7, 1),
    (0, 4, 2),
    (1, 5, 2),
    (2, 6, 2),
    (3, 7, 2),
];

/// Cell offsets of the 4 cells sharing that edge, in CCW order viewed from +axis.
/// This order yields a +axis face normal when the min corner is inside
const QUAD_RING: [[(i64, i64, i64); 4]; 3] = [
    [(0, -1, -1), (0, 0, -1), (0, 0, 0), (0, -1, 0)],
    [(-1, 0, -1), (-1, 0, 0), (0, 0, 0), (0, 0, -1)],
    [(-1, -1, 0), (0, -1, 0), (0, 0, 0), (-1, 0, 0)],
];

const ROOT_ITERATIONS: usize = 8;
const GRID_JITTER: f64 = 1.0 / 1024.0;
/// (`grid_key * 3 + axis`, grid_key < (2^depth + 1)^3) fit in u64
pub const MAX_DEPTH: u32 = 20;

#[inline(always)]
fn corner_of(ix: i64, iy: i64, iz: i64, c: usize) -> (i64, i64, i64) {
    (
        ix + (c & 1) as i64,
        iy + (c >> 1 & 1) as i64,
        iz + (c >> 2 & 1) as i64,
    )
}

pub struct Grid {
    pub min: Vec3,
    pub voxel: f64,
    pub cells: i64,
    pub stride: u64,
}

impl Grid {
    #[inline(always)]
    pub fn corner_position(&self, ix: i64, iy: i64, iz: i64) -> Vec3 {
        Vec3 {
            x: self.min.x + ix as f64 * self.voxel,
            y: self.min.y + iy as f64 * self.voxel,
            z: self.min.z + iz as f64 * self.voxel,
        }
    }

    #[inline(always)]
    pub fn grid_key(&self, ix: i64, iy: i64, iz: i64) -> u64 {
        ix as u64 + self.stride * (iy as u64 + self.stride * iz as u64)
    }
}

pub struct Mesher {
    engine: Engine,
    grid: Grid,
    cache: ChunkCache,
    leaves: Vec<u32>,
    pub positions: Vec<f32>,
    pub normals: Vec<f32>,
    pub indices: Vec<u32>,
    pub truncated: bool,
    #[cfg(test)]
    vertex_ids: Vec<(u64, u8)>,
}

impl Mesher {
    pub fn new(engine: Engine) -> Self {
        Self {
            engine,
            grid: Grid {
                min: Vec3::ZERO,
                voxel: 1.0,
                cells: 1,
                stride: 2,
            },
            cache: ChunkCache::default(),
            leaves: Vec::new(),
            positions: Vec::new(),
            normals: Vec::new(),
            indices: Vec::new(),
            truncated: false,
            #[cfg(test)]
            vertex_ids: Vec::new(),
        }
    }

    pub fn set_grid(
        &mut self,
        min_x: f64,
        min_y: f64,
        min_z: f64,
        size: f64,
        depth: u32,
    ) -> Result<(), MathError> {
        if depth > MAX_DEPTH {
            return Err(MathError::DepthTooLarge {
                depth,
                max: MAX_DEPTH,
            });
        }
        let cells = 1i64 << depth;
        let voxel = size / cells as f64;
        let jitter = voxel * GRID_JITTER;
        self.grid = Grid {
            min: Vec3 {
                x: min_x + jitter,
                y: min_y + jitter,
                z: min_z + jitter,
            },
            voxel,
            cells,
            stride: cells as u64 + 1,
        };
        Ok(())
    }

    /// Meshes the cube [x0, x0 + span)^3 into `positions`/`normals`/`indices`
    /// Stops early by truncated once `max_vertices` is reached
    /// Returns the index count
    pub fn solve_chunk(&mut self, x0: u32, y0: u32, z0: u32, span: u32, max_vertices: u32) -> u32 {
        self.cache.clear();
        self.leaves.clear();
        self.positions.clear();
        self.normals.clear();
        self.indices.clear();
        self.truncated = false;
        #[cfg(test)]
        self.vertex_ids.clear();

        collect_leaves(
            &self.engine,
            &self.grid,
            x0 as i64,
            y0 as i64,
            z0 as i64,
            span as i64,
            &mut self.leaves,
        );
        if self.leaves.is_empty() {
            return 0;
        }

        // The leaves are in-chunk, so the max corner is exclusive. The min corner is inside the chunk
        let (x1, y1, z1) = ((x0 + span) as i64, (y0 + span) as i64, (z0 + span) as i64);
        let leaves = std::mem::take(&mut self.leaves);

        for leaf in leaves.chunks_exact(3) {
            if self.positions.len() / 3 >= max_vertices as usize {
                self.truncated = true;
                break;
            }
            let (ix, iy, iz) = (leaf[0] as i64, leaf[1] as i64, leaf[2] as i64);
            let cell = self.get_cell(ix, iy, iz);
            if cell.is_empty() {
                continue;
            }

            for &(corner_a, corner_b, axis) in CELL_EDGES.iter() {
                let inside = cell.mask >> corner_a & 1 == 1;
                if inside == (cell.mask >> corner_b & 1 == 1) {
                    continue;
                }
                let (ex, ey, ez) = corner_of(ix, iy, iz, corner_a);
                // The edge is shared by two cells, so the max corner is exclusive. The min corner is inside the chunk
                if ex >= x1 || ey >= y1 || ez >= z1 {
                    continue;
                }
                let edge_key = self.grid.grid_key(ex, ey, ez) * 3 + axis as u64;
                if self.edge_rejected(edge_key) {
                    continue;
                }
                if !self.cache.emitted_edges.insert(edge_key) {
                    continue;
                }
                self.emit_quad(ex, ey, ez, axis, inside);
            }
        }

        self.leaves = leaves;
        if self.indices.is_empty() {
            self.positions.clear();
            self.normals.clear();
            #[cfg(test)]
            self.vertex_ids.clear();
        }
        self.indices.len() as u32
    }

    /// Returns the cell by creating one vertex per live component on first access
    /// Empty if the surface not cross it
    fn get_cell(&mut self, ix: i64, iy: i64, iz: i64) -> Cell {
        let n = self.grid.cells;
        if ix < 0 || iy < 0 || iz < 0 || ix >= n || iy >= n || iz >= n {
            return EMPTY_CELL;
        }
        let key = self.grid.grid_key(ix, iy, iz);
        if let Some(&cached) = self.cache.cells.get(&key) {
            return cached;
        }

        let (values, inside_mask) = self.corner_signs(ix, iy, iz);
        if inside_mask == 0 || inside_mask == 0xff {
            self.cache.cells.insert(key, EMPTY_CELL);
            return EMPTY_CELL;
        }

        let polarity = self.face_polarity(ix, iy, iz, inside_mask);
        let topo = topo_cell(inside_mask, polarity);

        let mut comp_hits = [(
            [Intersection {
                position: Vec3::ZERO,
                normal: Vec3::ZERO,
            }; 12],
            0usize,
        ); 4];

        for (edge_idx, &(corner_a, corner_b, axis)) in CELL_EDGES.iter().enumerate() {
            if (values[corner_a] < 0.0) == (values[corner_b] < 0.0) {
                continue;
            }
            let (ex, ey, ez) = corner_of(ix, iy, iz, corner_a);
            if let Some(hit) =
                self.edge_intersection(ex, ey, ez, axis, values[corner_a], values[corner_b])
            {
                let comp_id = topo.edge_comp[edge_idx] as usize;
                comp_hits[comp_id].0[comp_hits[comp_id].1] = hit;
                comp_hits[comp_id].1 += 1;
            }
        }

        let v_base = (self.positions.len() / 3) as i32;
        let mut live = 0u8;
        let origin = self.grid.corner_position(ix, iy, iz);

        // QEF solve for each component -> Produce vertex and normal
        // Solving in the local cell frame
        for comp in 0..(topo.n as usize) {
            // The component's edge hits are stored in `comp_hits[comp]`, with the count in `.1`
            let count = comp_hits[comp].1;
            if count == 0 {
                continue;
            }
            let vertex = solve_qef(&comp_hits[comp].0[..count], origin, self.grid.voxel);
            let normal = self.calculate_normal(vertex);

            self.positions
                .extend_from_slice(&[vertex.x as f32, vertex.y as f32, vertex.z as f32]);
            self.normals
                .extend_from_slice(&[normal.x as f32, normal.y as f32, normal.z as f32]);

            #[cfg(test)]
            self.vertex_ids.push((key, comp as u8));

            live |= 1 << comp;
        }

        if live == 0 {
            self.cache.cells.insert(key, EMPTY_CELL);
            return EMPTY_CELL;
        }

        let cell = Cell {
            v_base,
            live,
            mask: inside_mask,
            polarity,
        };
        self.cache.cells.insert(key, cell);
        cell
    }

    /// Emits a quad around the edge (ex, ey, ez) along `axis`, using the 4 cells in CCW order as viewed from +axis
    /// The min corner is inside iff `min_corner_inside`
    fn emit_quad(&mut self, ex: i64, ey: i64, ez: i64, axis: usize, min_corner_inside: bool) {
        let mut quad = [0u32; 4];
        let mut len = 0;
        for &(dx, dy, dz) in QUAD_RING[axis].iter() {
            let cell = self.get_cell(ex + dx, ey + dy, ez + dz);
            // Off the grid. Checked first: an empty cell's mask labels no edges
            if cell.is_empty() {
                continue;
            }
            // For this cell, the edge sits at the far side of each axis the ring steps back along
            let (u, v) = match axis {
                0 => (-dy, -dz),
                1 => (-dx, -dz),
                _ => (-dx, -dy),
            };
            let edge = local_edge(axis, u as u32, v as u32);
            let idx = cell.v_idx(topo_cell(cell.mask, cell.polarity).edge_comp[edge]);
            if idx >= 0 {
                quad[len] = idx as u32;
                len += 1;
            }
        }
        if len < 4 {
            return;
        }
        if !min_corner_inside {
            quad.reverse();
        }
        self.indices.extend_from_slice(&[quad[0], quad[1], quad[2]]);
        self.indices.extend_from_slice(&[quad[0], quad[2], quad[3]]);
    }

    fn corner_signs(&mut self, ix: i64, iy: i64, iz: i64) -> ([f64; 8], u8) {
        let mut values = [0.0f64; 8];
        let mut inside_mask = 0u8;
        for corner in 0..8 {
            // Return the corner value in each axis
            let (corner_x, corner_y, corner_z) = corner_of(ix, iy, iz, corner);
            values[corner] =
                self.cache
                    .corner_value(&self.engine, &self.grid, corner_x, corner_y, corner_z);
            if values[corner] < 0.0 {
                inside_mask |= 1 << corner;
            }
        }
        (values, inside_mask)
    }

    // Returns a bitmask of the faces that are shared with an adjacent cell that is inside the surface
    // The min corner is inside iff `mask` has bit 0 set
    fn face_polarity(&mut self, ix: i64, iy: i64, iz: i64, mask: u8) -> u8 {
        let shared = TOPO_CELL[mask as usize].shared_faces;
        let mut polarity = 0u8;
        if shared == 0 {
            return polarity;
        }
        let n = self.grid.cells;
        for face in 0..6usize {
            if shared >> face & 1 == 0 {
                continue;
            }
            let step = if face & 1 == 1 { 1 } else { -1 };
            // The adjacent cell's min corner is at the far side of the face, so step along the axis
            let (nx, ny, nz) = match face >> 1 {
                0 => (ix + step, iy, iz),
                1 => (ix, iy + step, iz),
                _ => (ix, iy, iz + step),
            };
            if nx < 0 || ny < 0 || nz < 0 || nx >= n || ny >= n || nz >= n {
                continue;
            }
            let (_, neighbour) = self.corner_signs(nx, ny, nz);
            if TOPO_CELL[neighbour as usize].shared_faces >> (face ^ 1) & 1 == 1 {
                polarity |= 1 << face;
            }
        }
        polarity
    }

    fn edge_intersection(
        &mut self,
        ex: i64,
        ey: i64,
        ez: i64,
        axis: usize,
        /// Expression values at the edge's two end corners
        val_a: f64,
        val_b: f64,
    ) -> Option<Intersection> {
        let key = self.grid.grid_key(ex, ey, ez) * 3 + axis as u64;
        if let Some(&cached) = self.cache.edges.get(&key) {
            return cached;
        }
        let p1 = self.grid.corner_position(ex, ey, ez);
        let p2 = self.grid.corner_position(
            ex + (axis == 0) as i64,
            ey + (axis == 1) as i64,
            ez + (axis == 2) as i64,
        );
        let (l, r) = self.find_root(p1, p2, val_a);
        /// For continuous expressions, finite endpoints with opposite signs guarantee a root
        /// Keep the finite check to guard against overflow
        let real_root = if self.engine.pole_risk {
            self.brackets_root(l, r, axis)
        } else {
            val_a.is_finite() && val_b.is_finite()
        };
        if !real_root {
            self.cache.edges.insert(key, None);
            return None;
        }
        let position = Vec3 {
            x: (l.x + r.x) * 0.5,
            y: (l.y + r.y) * 0.5,
            z: (l.z + r.z) * 0.5,
        };
        let (_, normal) = self.eval_dual_at(position);
        let data = Intersection { position, normal };
        self.cache.edges.insert(key, Some(data));
        Some(data)
    }

    #[inline(always)]
    fn edge_rejected(&self, key: u64) -> bool {
        matches!(self.cache.edges.get(&key), Some(None))
    }

    /// Avoid poles
    fn brackets_root(&self, l: Vec3, r: Vec3, axis: usize) -> bool {
        let (fl, slope_l) = self.value_and_slope(l, axis);
        let (fr, slope_r) = self.value_and_slope(r, axis);
        if !fl.is_finite() || !fr.is_finite() {
            return false;
        }
        fl == 0.0 || fr == 0.0 || fl * slope_l < 0.0 || fr * slope_r > 0.0
    }

    /// Value and partial derivative along `axis`, the direction of +x/+y/+z
    fn value_and_slope(&self, p: Vec3, axis: usize) -> (f64, f64) {
        let (dx, dy, dz) = Dual3::init(p.x, p.y, p.z);
        let d = self.engine.eval_dual(dx, dy, dz);
        let slope = match axis {
            0 => d.dx,
            1 => d.dy,
            _ => d.dz,
        };
        (d.v, slope)
    }

    /// Returns the final bracket: `l` keeps the sign of `v1`, `r` does not.
    fn find_root(&self, p1: Vec3, p2: Vec3, v1: f64) -> (Vec3, Vec3) {
        let sign1 = sign(v1);
        let (mut l, mut r) = (p1, p2);
        for _ in 0..ROOT_ITERATIONS {
            let m = Vec3 {
                x: (l.x + r.x) * 0.5,
                y: (l.y + r.y) * 0.5,
                z: (l.z + r.z) * 0.5,
            };
            if sign(self.engine.eval_f64(m.x, m.y, m.z)) == sign1 {
                l = m;
            } else {
                r = m;
            }
        }
        (l, r)
    }

    fn calculate_normal(&self, position: Vec3) -> Vec3 {
        self.eval_dual_at(position).1
    }

    fn eval_dual_at(&self, position: Vec3) -> (f64, Vec3) {
        let (dx, dy, dz) = Dual3::init(position.x, position.y, position.z);
        let result = self.engine.eval_dual(dx, dy, dz);

        let len = (result.dx * result.dx + result.dy * result.dy + result.dz * result.dz).sqrt();
        if !len.is_finite() || len == 0.0 {
            return (
                result.v,
                Vec3 {
                    x: 0.0,
                    y: 1.0,
                    z: 0.0,
                },
            );
        }
        (
            result.v,
            Vec3 {
                x: result.dx / len,
                y: result.dy / len,
                z: result.dz / len,
            },
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::parser::parse_expression;
    use std::collections::HashMap;

    fn mesher(expr: &str) -> Mesher {
        Mesher::new(Engine::new(parse_expression(expr).unwrap()).unwrap())
    }

    /// Verify `ids[i]` is the `(grid_key, component)` of `vertices[i]`
    struct Welded {
        vertices: Vec<[f32; 3]>,
        normals: Vec<[f32; 3]>,
        triangles: Vec<[u32; 3]>,
        ids: Vec<(u64, u8)>,
    }

    fn mesh_all(
        m: &mut Mesher,
        depth: u32,
        chunks_per_axis: u32,
    ) -> (Vec<[f32; 3]>, Vec<[u32; 3]>) {
        let weldedMesh = mesh_welded(m, depth, chunks_per_axis);
        (weldedMesh.vertices, weldedMesh.triangles)
    }

    /// Meshes the full grid chunk by chunk, welding by `(grid_key, component)`
    /// Position cannot be the key: two components of one cell may legitimately coincide
    /// A vertex seen from two chunks must be bit-identical -> seam wouldn't crack
    fn mesh_welded(m: &mut Mesher, depth: u32, chunks_per_axis: u32) -> Welded {
        let span = (1u32 << depth) / chunks_per_axis;
        let mut vertices: Vec<[f32; 3]> = Vec::new();
        let mut normals: Vec<[f32; 3]> = Vec::new();
        let mut ids: Vec<(u64, u8)> = Vec::new();
        let mut weld: HashMap<(u64, u8), u32> = HashMap::new();
        let mut triangles = Vec::new();
        for cz in 0..chunks_per_axis {
            for cy in 0..chunks_per_axis {
                for cx in 0..chunks_per_axis {
                    m.solve_chunk(cx * span, cy * span, cz * span, span, u32::MAX);
                    let remap: Vec<u32> = m
                        .positions
                        .chunks_exact(3)
                        .zip(m.normals.chunks_exact(3))
                        .zip(m.vertex_ids.iter())
                        .map(|((p, n), &id)| {
                            let w = *weld.entry(id).or_insert_with(|| {
                                vertices.push([p[0], p[1], p[2]]);
                                normals.push([n[0], n[1], n[2]]);
                                ids.push(id);
                                vertices.len() as u32 - 1
                            });
                            let seen = vertices[w as usize];
                            assert!(
                                (0..3).all(|i| seen[i].to_bits() == p[i].to_bits()),
                                "seam vertex {id:?} differs between chunks"
                            );
                            
                            let visited_normal = normals[w as usize];
                            assert!(
                                (0..3).all(|i| visited_normal[i].to_bits() == n[i].to_bits()),
                                "seam normal {id:?} differs between chunks"
                            );
                            w
                        })
                        .collect();
                    for t in m.indices.chunks_exact(3) {
                        triangles.push([
                            remap[t[0] as usize],
                            remap[t[1] as usize],
                            remap[t[2] as usize],
                        ]);
                    }
                }
            }
        }
        Welded {
            vertices,
            normals,
            triangles,
            ids,
        }
    }

    #[test]
    fn sphere_is_watertight_across_chunks() {
        let mut m = mesher("x^2 + y^2 + z^2 - 16");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 6).unwrap();
        let (vertices, triangles) = mesh_all(&mut m, 6, 4);
        assert!(!triangles.is_empty());

        for v in &vertices {
            let r = ((v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) as f64).sqrt();
            assert!((r - 4.0).abs() < 0.2, "vertex off surface: r = {r}");
        }
        // Closed, consistently oriented manifold: every directed edge appears once and its reverse once
        let mut directed: HashMap<(u32, u32), u32> = HashMap::new();
        for t in &triangles {
            for (a, b) in [(t[0], t[1]), (t[1], t[2]), (t[2], t[0])] {
                *directed.entry((a, b)).or_default() += 1;
            }
        }
        for (&(a, b), &count) in &directed {
            assert_eq!(count, 1, "duplicate directed edge {a}->{b}");
            assert!(directed.contains_key(&(b, a)), "open edge {a}->{b}");
        }
    }

    #[test]
    fn chunking_does_not_change_the_mesh() {
        let mut m = mesher("x^2 + y^2 + z^2 - 16");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 5).unwrap();
        let (v1, t1) = mesh_all(&mut m, 5, 1);
        let (v4, t4) = mesh_all(&mut m, 5, 4);
        assert_eq!(v1.len(), v4.len());
        assert_eq!(t1.len(), t4.len());
    }

    #[test]
    fn chunking_keeps_every_multi_component_vertex() {
        let mut m = mesher("sin(3.0*x) * sin(3.0*y) * sin(3.0*z)");
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();
        let by_id = |w: &Welded| -> HashMap<(u64, u8), [u32; 3]> {
            w.ids
                .iter()
                .zip(&w.vertices)
                .map(|(&id, v)| (id, [v[0].to_bits(), v[1].to_bits(), v[2].to_bits()]))
                .collect()
        };
        let one = mesh_welded(&mut m, 5, 1);
        let four = mesh_welded(&mut m, 5, 4);
        assert_eq!(one.triangles.len(), four.triangles.len());
        assert!(by_id(&one) == by_id(&four), "chunking changed the vertices");
    }

    #[test]
    fn sphere_normals_point_outward() {
        let mut m = mesher("x^2 + y^2 + z^2 - 16");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 4).unwrap();
        let (vertices, triangles) = mesh_all(&mut m, 4, 1);
        for t in &triangles {
            let [a, b, c] = [
                vertices[t[0] as usize],
                vertices[t[1] as usize],
                vertices[t[2] as usize],
            ];
            let u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
            let w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            let n = [
                u[1] * w[2] - u[2] * w[1],
                u[2] * w[0] - u[0] * w[2],
                u[0] * w[1] - u[1] * w[0],
            ];
            assert!(
                n[0] * a[0] + n[1] * a[1] + n[2] * a[2] > 0.0,
                "inward-facing triangle"
            );
        }
    }

    #[test]
    fn vertex_budget_truncates() {
        let mut m = mesher("x^2 + y^2 + z^2 - 16");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 6).unwrap();
        m.solve_chunk(0, 0, 0, 64, 100);
        assert!(m.truncated);
        assert!(m.positions.len() / 3 < 150);
        assert!(m
            .indices
            .iter()
            .all(|&i| (i as usize) < m.positions.len() / 3));
    }

    /// One leaf can add several vertices; the partial mesh must still index only what exists
    #[test]
    fn vertex_budget_truncates_multi_component_cells() {
        let mut m = mesher("sin(3.0*x) * sin(3.0*y) * sin(3.0*z)");
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();
        m.solve_chunk(0, 0, 0, 32, 100);
        assert!(m.truncated);
        assert_eq!(m.positions.len() / 3, m.vertex_ids.len());
        assert!(m
            .indices
            .iter()
            .all(|&i| (i as usize) < m.positions.len() / 3));
    }

    /// Every crossing edge must be rejected, leaving no vertices and no quad stitched across the pole
    #[test]
    fn pole_produces_no_surface() {
        let mut m = mesher("1/x");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 4).unwrap();
        assert_eq!(m.solve_chunk(0, 0, 0, 16, u32::MAX), 0);
        assert!(m.positions.is_empty(), "spurious surface at the pole");
    }

    /// The corner beside the pole has a huge value -> any threshold scaled by corner values would accept this as a root
    #[test]
    fn pole_next_to_a_corner_produces_no_surface() {
        let mut m = mesher("1/(x - 3/4096 - 0.000000001)");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 4).unwrap();
        assert_eq!(m.solve_chunk(0, 0, 0, 16, u32::MAX), 0);
    }

    #[test]
    fn repeated_poles_produce_no_surface() {
        let mut m = mesher("1/sin(3.0*x)");
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();
        assert_eq!(m.solve_chunk(0, 0, 0, 32, u32::MAX), 0);
    }

    /// A sign flip through a finite jump has no root either
    #[test]
    fn jump_produces_no_surface() {
        let mut m = mesher("x/abs(x)");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 4).unwrap();
        assert_eq!(m.solve_chunk(0, 0, 0, 16, u32::MAX), 0);
    }

    /// The real sheets of y = 1/x survive while the pole at x = 0 stays out
    /// The mesh stops at the pole -> no edge may be doubled
    #[test]
    fn surface_beside_a_pole_keeps_only_its_roots() {
        let mut m = mesher("1/x - y");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 5).unwrap();
        let w = mesh_welded(&mut m, 5, 1);
        assert!(!w.triangles.is_empty());
        assert_eq!(manifold_defects(&w, 5).duplicate_edges, 0);
        for v in &w.vertices {
            let residual = (v[0] as f64) * (v[1] as f64) - 1.0;
            assert!(residual.abs() < 3.0, "vertex off y = 1/x: {v:?}");
        }
    }

    /// A root right beside a corner must survive by scaling a threshold by the smaller corner value
    /// Reject every edge of the straddling cells and erase the whole plane
    #[test]
    fn root_next_to_a_corner_survives() {
        let mut m = mesher("x - 3/4096 - 0.000000001");
        m.set_grid(-6.0, -6.0, -6.0, 12.0, 4).unwrap();
        let (vertices, triangles) = mesh_all(&mut m, 4, 1);
        assert!(!triangles.is_empty(), "plane erased by the pole filter");
        for v in &vertices {
            assert!(
                (v[0] as f64 - 3.0 / 4096.0).abs() < 0.01,
                "vertex off the plane: x = {}",
                v[0]
            );
        }
    }

    #[test]
    fn empty_region_returns_nothing() {
        let mut m = mesher("x^2 + y^2 + z^2 - 16");
        m.set_grid(100.0, 100.0, 100.0, 1.0, 4).unwrap();
        assert_eq!(m.solve_chunk(0, 0, 0, 16, u32::MAX), 0);
        assert!(m.positions.is_empty());
    }

    #[test]
    fn depth_beyond_key_range_is_rejected() {
        let mut m = mesher("x");
        assert!(m.set_grid(0.0, 0.0, 0.0, 1.0, MAX_DEPTH).is_ok());
        assert_eq!(
            m.set_grid(0.0, 0.0, 0.0, 1.0, MAX_DEPTH + 1),
            Err(MathError::DepthTooLarge {
                depth: MAX_DEPTH + 1,
                max: MAX_DEPTH
            })
        );
    }

    #[derive(Debug, Default, PartialEq)]
    struct Defects {
        /// A directed edge used twice (more than two faces meet or orientation flipped)
        duplicate_edges: usize,
        /// An unpaired edge away from the grid boundary
        open_interior_edges: usize,
        /// A vertex whose faces form more than one fan, away from the grid boundary
        bowties: usize,
    }

    /// Returns the number of defects in a welded mesh
    fn manifold_defects(w: &Welded, depth: u32) -> Defects {
        let cells = 1u64 << depth;
        let stride = cells + 1;
        let on_boundary: Vec<bool> = w
            .ids
            .iter()
            .map(|&(key, _)| {
                [key % stride, key / stride % stride, key / stride / stride]
                    .iter()
                    .any(|&c| c == 0 || c == cells - 1)
            })
            .collect();

        let mut directed: HashMap<(u32, u32), u32> = HashMap::new();
        let mut links: Vec<HashMap<u32, Vec<u32>>> = vec![HashMap::new(); w.vertices.len()];
        for t in &w.triangles {
            for i in 0..3 {
                let (a, b, c) = (t[i], t[(i + 1) % 3], t[(i + 2) % 3]);
                *directed.entry((a, b)).or_default() += 1;
                let link = &mut links[a as usize];
                link.entry(b).or_default().push(c);
                link.entry(c).or_default().push(b);
            }
        }

        let mut defects = Defects::default();
        for (&(a, b), &count) in &directed {
            if count > 1 {
                defects.duplicate_edges += 1;
            }
            if !directed.contains_key(&(b, a))
                && !(on_boundary[a as usize] && on_boundary[b as usize])
            {
                defects.open_interior_edges += 1;
            }
        }
        for (v, link) in links.iter().enumerate() {
            let mut seen: Vec<u32> = Vec::new();
            let mut fans = 0;
            for &start in link.keys() {
                if seen.contains(&start) {
                    continue;
                }
                fans += 1;
                let mut stack = vec![start];
                while let Some(u) = stack.pop() {
                    if !seen.contains(&u) {
                        seen.push(u);
                        stack.extend_from_slice(&link[&u]);
                    }
                }
            }
            if fans > 1 && !on_boundary[v] {
                defects.bowties += 1;
            }
        }
        defects
    }

    #[test]
    fn dense_ambiguous_surface_is_manifold() {
        let mut m = mesher("sin(3.0*x) * sin(3.0*y) * sin(3.0*z)");
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();

        for chunks in [1, 4] {
            let w = mesh_welded(&mut m, 5, chunks);
            assert!(!w.triangles.is_empty(), "Mesh should not be empty");
            assert!(
                w.ids.iter().any(|&(_, comp)| comp > 0),
                "surface never exercised a multi-component cell"
            );
            assert_eq!(manifold_defects(&w, 5), Defects::default());
        }
    }

    #[test]
    fn under_resolved_gyroid_is_manifold() {
        let mut m = mesher("sin(9.0*x)*cos(9.0*y) + sin(9.0*y)*cos(9.0*z) + sin(9.0*z)*cos(9.0*x)");
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 4).unwrap();
        for chunks in [1, 4] {
            let w = mesh_welded(&mut m, 4, chunks);
            assert!(!w.triangles.is_empty());
            assert_eq!(manifold_defects(&w, 4), Defects::default());
        }
    }

    /// Frequencies far above the grid's -> Close sign pattern to noise
    #[test]
    fn noise_like_fields_are_manifold() {
        for expr in [
            "sin(23.0*x + 7.0*y)*cos(17.0*y - 5.0*z) + sin(13.0*z + 11.0*x)*cos(19.0*x + 3.0*z)",
            "sin(31.0*x)*sin(29.0*y)*sin(37.0*z) + 0.3",
            "sin(31.0*x)*sin(29.0*y)*sin(37.0*z) - 0.3",
            "cos(41.0*x + 43.0*y + 47.0*z) + sin(53.0*x*y) + cos(59.0*y*z)",
        ] {
            let mut m = mesher(expr);
            m.set_grid(-3.0, -3.0, -3.0, 6.0, 4).unwrap();
            for chunks in [1, 4] {
                let w = mesh_welded(&mut m, 4, chunks);
                assert!(!w.triangles.is_empty(), "{expr}");
                assert_eq!(manifold_defects(&w, 4), Defects::default(), "{expr}");
            }
        }
    }
    
    const TORUS: &str = "(x*x + y*y + z*z + 3.51)*(x*x + y*y + z*z + 3.51) - 16.0*(x*x + y*y)";
    const THIN_SHEET: &str = "x*x - 0.0225";
    const OCTAHEDRON: &str = "abs(x) + abs(y) + abs(z) - 2.0";
    const CROSSING_PLANES: &str = "x*y";

    /// Position bits + normal bits per welded vertex, keyed by `(grid_key, component)`
    fn fingerprint(w: &Welded) -> HashMap<(u64, u8), [u32; 6]> {
        w.ids
            .iter()
            .zip(w.vertices.iter().zip(&w.normals))
            .map(|(&id, (v, n))| {
                (
                    id,
                    [
                        v[0].to_bits(),
                        v[1].to_bits(),
                        v[2].to_bits(),
                        n[0].to_bits(),
                        n[1].to_bits(),
                        n[2].to_bits(),
                    ],
                )
            })
            .collect()
    }

    /// Every normal is finite and unit length, and every vertex shoule stay inside its own cell
    fn assert_vertex_health(w: &Welded, grid: &Grid, label: &str) {
        let stride = grid.stride;
        let slack = grid.voxel * 1e-3;
        for (&(key, comp), (v, n)) in w.ids.iter().zip(w.vertices.iter().zip(&w.normals)) {
            let length = ((n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) as f64).sqrt();
            assert!(
                length.is_finite() && (length - 1.0).abs() < 1e-3,
                "{label}: normal of {key}/{comp} is not unit: {n:?}"
            );
            let (ix, iy, iz) = (
                (key % stride) as i64,
                (key / stride % stride) as i64,
                (key / stride / stride) as i64,
            );
            let min = grid.corner_position(ix, iy, iz);
            for (axis, (value, lo)) in [v[0], v[1], v[2]]
                .iter()
                .zip([min.x, min.y, min.z])
                .enumerate()
            {
                let value = *value as f64;
                assert!(
                    value >= lo - slack && value <= lo + grid.voxel + slack,
                    "{label}: vertex {key}/{comp} left its cell on axis {axis}: {value} not in [{lo}, {}]",
                    lo + grid.voxel
                );
            }
        }
    }

    /// Positions *and* normals of every shared vertex must survive re-chunking unchanged
    #[test]
    fn chunk_seam_invariance() {
        for (expr, depth) in [
            ("x^2 + y^2 + z^2 - 16", 4),
            (TORUS, 4),
            ("sin(3.0*x) * sin(3.0*y) * sin(3.0*z)", 4),
            (
                "sin(9.0*x)*cos(9.0*y) + sin(9.0*y)*cos(9.0*z) + sin(9.0*z)*cos(9.0*x)",
                4,
            ),
        ] {
            let mut m = mesher(expr);
            m.set_grid(-3.0, -3.0, -3.0, 6.0, depth).unwrap();
            let one = mesh_welded(&mut m, depth, 1);
            assert!(!one.triangles.is_empty(), "{expr}");
            let base = fingerprint(&one);
            for chunks in [2, 4] {
                let split = mesh_welded(&mut m, depth, chunks);
                assert_eq!(one.triangles.len(), split.triangles.len(), "{expr} at {chunks}^3");
                assert!(
                    base == fingerprint(&split),
                    "{expr}: {chunks}^3 chunking changed a position or a normal"
                );
            }
        }
    }

    #[test]
    fn torus_is_manifold() {
        let mut m = mesher(TORUS);
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();
        for chunks in [1, 4] {
            let w = mesh_welded(&mut m, 5, chunks);
            assert!(!w.triangles.is_empty());
            assert_eq!(manifold_defects(&w, 5), Defects::default());
            assert_vertex_health(&w, &m.grid, "torus");
            // Every vertex sits on the quartic's zero set, within one cell of it
            for v in &w.vertices {
                let (x, y, z) = (v[0] as f64, v[1] as f64, v[2] as f64);
                let radial = (x * x + y * y).sqrt();
                let residual = (radial - 2.0) * (radial - 2.0) + z * z - 0.49;
                assert!(residual.abs() < 0.5, "vertex off the torus: {v:?}");
            }
        }
    }

    #[test]
    fn thin_sheet_is_manifold() {
        let mut m = mesher(THIN_SHEET);
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();
        for chunks in [1, 4] {
            let w = mesh_welded(&mut m, 5, chunks);
            assert!(!w.triangles.is_empty());
            assert_eq!(manifold_defects(&w, 5), Defects::default());
            assert_vertex_health(&w, &m.grid, "thin sheet");
            // Both sheets must survive: one at x = -0.15, one at x = +0.15
            assert!(w.vertices.iter().any(|v| v[0] < 0.0), "lost the -x sheet");
            assert!(w.vertices.iter().any(|v| v[0] > 0.0), "lost the +x sheet");
        }
    }

    #[test]
    fn sharp_crease_is_manifold() {
        let mut m = mesher(OCTAHEDRON);
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();
        for chunks in [1, 4] {
            let w = mesh_welded(&mut m, 5, chunks);
            assert!(!w.triangles.is_empty());
            assert_eq!(manifold_defects(&w, 5), Defects::default());
            assert_vertex_health(&w, &m.grid, "octahedron");
            for v in &w.vertices {
                let l1 = (v[0] as f64).abs() + (v[1] as f64).abs() + (v[2] as f64).abs();
                assert!((l1 - 2.0).abs() < 0.4, "vertex off the octahedron: {v:?}");
            }
        }
    }

    #[test]
    fn corner_aligned_planes_survive_chunking() {
        // 21.6 = BOX_WORLD_SIZE * 1.2: the voxel the app really uses is not a power of two
        for (min, size) in [(-10.8f64, 21.6f64), (-24.0, 48.0)] {
            for depth in [4u32, 5, 6] {
                for expr in ["y - x", "z - x", "z - y", "y - 1.37", "x + 0.3*y - 0.5"] {
                    let mut m = mesher(expr);
                    m.set_grid(min, min, min, size, depth).unwrap();

                    let base = mesh_welded(&mut m, depth, 1);
                    assert!(!base.triangles.is_empty(), "{expr} min={min} d={depth}");
                    assert_eq!(manifold_defects(&base, depth), Defects::default(), "{expr}");

                    for chunks in [2u32, 4] {
                        let w = mesh_welded(&mut m, depth, chunks);
                        assert_eq!(
                            base.triangles.len(),
                            w.triangles.len(),
                            "{expr} min={min} d={depth}: {chunks}^3 chunking lost quads"
                        );
                        assert_eq!(
                            manifold_defects(&w, depth),
                            Defects::default(),
                            "{expr} min={min} d={depth} ch={chunks}"
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn crossing_planes_stay_manifold() {
        let mut m = mesher(CROSSING_PLANES);
        m.set_grid(-3.0, -3.0, -3.0, 6.0, 5).unwrap();
        for chunks in [1, 4] {
            let w = mesh_welded(&mut m, 5, chunks);
            assert!(!w.triangles.is_empty());
            assert_vertex_health(&w, &m.grid, "crossing planes");
            assert_eq!(manifold_defects(&w, 5), Defects::default());
        }
    }
}
