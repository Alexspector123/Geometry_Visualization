pub const NONE: u8 = 0xFF;

pub const EDGES: [(u8, u8); 12] = [
    (0, 1),
    (2, 3),
    (4, 5),
    (6, 7), // x
    (0, 2),
    (1, 3),
    (4, 6),
    (5, 7), // y
    (0, 4),
    (1, 5),
    (2, 6),
    (3, 7), // z
];

/// Faces as cyclic corner loops;
const FACES: [[u8; 4]; 6] = [
    [0, 2, 6, 4],
    [1, 3, 7, 5], // x0, x1
    [0, 1, 5, 4],
    [2, 3, 7, 6], // y0, y1
    [0, 1, 3, 2],
    [4, 5, 7, 6], // z0, z1
];

#[derive(Clone, Copy)]
pub struct TopoCell {
    pub edge_comp: [u8; 12],
    pub n: u8,
    pub shared_faces: u8,
}

#[inline(always)]
const fn inside(mask: u8, corner: u8) -> bool {
    (mask >> corner) & 1 == 1
}

/// Disjoint-Set (Union-Find)
pub const fn identify_edges(a: u8, b: u8) -> usize {
    let (low, high) = if a < b { (a, b) } else { (b, a) };
    let distance = high ^ low;
    if distance == 1 {
        (low >> 1) as usize
    }
    // x: y + 2z
    else if distance == 2 {
        4 + ((low & 1) | ((low >> 2) << 1)) as usize
    }
    // y: x + 2z
    else {
        8 + (low & 3) as usize
    } // z: x + 2y
}

const fn find(p: &[u8; 12], mut x: u8) -> u8 {
    while p[x as usize] != x {
        x = p[x as usize];
    }
    x
}

const fn union(mut p: [u8; 12], a: usize, b: usize) -> [u8; 12] {
    let ra = find(&p, a as u8);
    let rb = find(&p, b as u8);
    if ra < rb {
        p[rb as usize] = ra
    } else if rb < ra {
        p[ra as usize] = rb
    }
    p
}

pub const fn build(mask: u8, polarity: u8) -> TopoCell {
    let mut part = [0u8, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    let mut face = 0;
    while face < 6 {
        let corner = FACES[face];
        // The edges of the face, in cyclic order, and whether they cross the surface
        let mut edge = [0usize; 4];
        // Whether the edge crosses the surface (the two corners are on opposite sides)
        let mut x = [false; 4];
        let mut ncross = 0;
        let mut i = 0;
        while i < 4 {
            let (a, b) = (corner[i], corner[(i + 1) & 3]);
            edge[i] = identify_edges(a, b);
            x[i] = inside(mask, a) != inside(mask, b);
            if x[i] {
                ncross += 1;
            }
            i += 1;
        }
        if ncross == 2 {
            let mut first_edge = 12usize;
            let mut i = 0;
            while i < 4 {
                if x[i] {
                    if first_edge == 12 {
                        first_edge = edge[i]
                    } else {
                        part = union(part, first_edge, edge[i])
                    }
                }
                i += 1;
            }
        } else if ncross == 4 {
            let separated_is_inside = (polarity >> face) & 1 == 0;
            let mut i = 0;
            while i < 4 {
                if inside(mask, corner[i]) == separated_is_inside {
                    part = union(part, edge[(i + 3) & 3], edge[i]);
                }
                i += 1;
            }
        }
        face += 1;
    }
    let mut root_id = [NONE; 12];
    let mut edge_comp = [NONE; 12];
    let mut n = 0u8;
    let mut k = 0;
    while k < 12 {
        let (a, b) = EDGES[k];
        if inside(mask, a) != inside(mask, b) {
            let r = find(&part, k as u8) as usize;
            if root_id[r] == NONE {
                root_id[r] = n;
                n += 1;
            }
            edge_comp[k] = root_id[r];
        }
        k += 1;
    }
    assert!(n <= 4);

    let mut shared_faces = 0u8;
    let mut face = 0;
    while face < 6 {
        if is_shared_face(&edge_comp, face) {
            shared_faces |= 1 << face;
        }
        face += 1;
    }
    TopoCell {
        edge_comp,
        n,
        shared_faces,
    }
}

const fn is_shared_face(edge_comp: &[u8; 12], f: usize) -> bool {
    let corner = FACES[f];
    let first = edge_comp[identify_edges(corner[0], corner[1])];
    if first == NONE {
        return false;
    }
    let mut i = 1;
    while i < 4 {
        if edge_comp[identify_edges(corner[i], corner[(i + 1) & 3])] != first {
            return false;
        }
        i += 1;
    }
    true
}

#[inline(always)]
pub fn topo_cell(mask: u8, polarity: u8) -> TopoCell {
    if polarity == 0 {
        TOPO_CELL[mask as usize]
    } else {
        // Gyroid and other surfaces can have a polarity that flips the inside/outside of the surface
        build(mask, polarity)
    }
}

pub static TOPO_CELL: [TopoCell; 256] = {
    let mut t = [TopoCell {
        edge_comp: [NONE; 12],
        n: 0,
        shared_faces: 0,
    }; 256];
    let mut m = 0;
    while m < 256 {
        t[m] = build(m as u8, 0);
        m += 1;
    }
    t
};

#[inline(always)]
pub fn local_edge(axis: usize, u: u32, v: u32) -> usize {
    axis * 4 + (u + 2 * v) as usize
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn edge_index_roundtrip() {
        for (k, &(a, b)) in EDGES.iter().enumerate() {
            assert_eq!(identify_edges(a, b), k);
        }
    }
    #[test]
    fn every_crossing_labelled() {
        for m in 0..=255u8 {
            let t = &TOPO_CELL[m as usize];
            for (k, &(a, b)) in EDGES.iter().enumerate() {
                assert_eq!(inside(m, a) != inside(m, b), t.edge_comp[k] != NONE);
            }
            assert_eq!(t.n == 0, m == 0 || m == 0xFF);
        }
    }

    #[test]
    fn every_polarity_stays_labelled_and_bounded() {
        for m in 0..=255u8 {
            for polarity in 0..64u8 {
                let t = build(m, polarity); // `build` itself asserts n <= 4
                for (k, &(a, b)) in EDGES.iter().enumerate() {
                    assert_eq!(inside(m, a) != inside(m, b), t.edge_comp[k] != NONE);
                }
            }
        }
    }

    fn subsets(bits: u8) -> impl Iterator<Item = u8> {
        (0..=bits).filter(move |s| s & !bits == 0)
    }

    // Avoid the case where two cells share a mesh edge twice -> non-manifold mesh
    #[test]
    fn no_pair_of_cells_ever_doubles_a_mesh_edge() {
        const AXIS_BIT: [u8; 3] = [1, 2, 4];
        let mut pairs = 0;
        for axis in 0..3usize {
            let (lo_face, hi_face) = (axis * 2, axis * 2 + 1);
            let bit = AXIS_BIT[axis];
            for a in 0..=255u8 {
                // `a` sits below `b`, so a's high corners on this axis are b's low corners
                let free = (0..8u8).filter(|c| c & bit != 0);
                for free_bits in 0..16u8 {
                    let mut b = 0u8;
                    for (i, c) in free.clone().enumerate() {
                        if a >> c & 1 == 1 {
                            b |= 1 << (c ^ bit);
                        }
                        if free_bits >> i & 1 == 1 {
                            b |= 1 << c;
                        }
                    }
                    let (ta, tb) = (TOPO_CELL[a as usize], TOPO_CELL[b as usize]);
                    let flip =
                        ta.shared_faces >> hi_face & 1 == 1 && tb.shared_faces >> lo_face & 1 == 1;
                    let (fa, fb) = (
                        if flip { 1u8 << hi_face } else { 0 },
                        if flip { 1u8 << lo_face } else { 0 },
                    );
                    for oa in subsets(ta.shared_faces & !(1 << hi_face)) {
                        for ob in subsets(tb.shared_faces & !(1 << lo_face)) {
                            let (x, y) = (build(a, oa | fa), build(b, ob | fb));
                            pairs += 1;
                            assert!(
                                !(is_shared_face(&x.edge_comp, hi_face)
                                    && is_shared_face(&y.edge_comp, lo_face)),
                                "axis {axis}: masks {a:#010b} / {b:#010b}, flips {oa:#08b} / {ob:#08b}"
                            );
                        }
                    }
                }
            }
        }
        assert!(pairs > 0);
    }
}
