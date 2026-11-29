/// The threshold for treating a singular value as zero
/// The QEF is rank-deficient if any eigenvalue is below this fraction of the largest
const QEF_RANK_THRESHOLD: f64 = 0.1;
/// Cyclic sweeps over the 3 off-diagonal entries; a symmetric 3x3 converges in far fewer
const JACOBI_SWEEPS: usize = 8;
/// Off-diagonal magnitude already indistinguishable from zero for unit-normal AtA entries
const JACOBI_EPSILON: f64 = 1e-30;

#[derive(Clone, Copy)]
pub struct Vec3 {
    pub x: f64,
    pub y: f64,
    pub z: f64,
}

impl Vec3 {
    pub const ZERO: Vec3 = Vec3 {
        x: 0.0,
        y: 0.0,
        z: 0.0,
    };

    #[inline(always)]
    fn is_finite(&self) -> bool {
        self.x.is_finite() && self.y.is_finite() && self.z.is_finite()
    }
}

#[derive(Clone, Copy)]
pub struct Intersection {
    pub position: Vec3,
    pub normal: Vec3,
}

pub fn solve_qef(hits: &[Intersection], min: Vec3, size: f64) -> Vec3 {
    let count = hits.len() as f64;
    let mut mass = Vec3::ZERO;
    let mut ata = [[0.0f64; 3]; 3];
    let mut atb = Vec3::ZERO;

    for Intersection { position, normal } in hits {
        mass.x += position.x;
        mass.y += position.y;
        mass.z += position.z;

        ata[0][0] += normal.x * normal.x;
        ata[0][1] += normal.x * normal.y;
        ata[0][2] += normal.x * normal.z;
        ata[1][1] += normal.y * normal.y;
        ata[1][2] += normal.y * normal.z;
        ata[2][2] += normal.z * normal.z;

        let d = normal.x * position.x + normal.y * position.y + normal.z * position.z;
        atb.x += normal.x * d;
        atb.y += normal.y * d;
        atb.z += normal.z * d;
    }
    ata[1][0] = ata[0][1];
    ata[2][0] = ata[0][2];
    ata[2][1] = ata[1][2];

    let mass = Vec3 {
        x: mass.x / count,
        y: mass.y / count,
        z: mass.z / count,
    };

    let residual = Vec3 {
        x: atb.x - (ata[0][0] * mass.x + ata[0][1] * mass.y + ata[0][2] * mass.z),
        y: atb.y - (ata[1][0] * mass.x + ata[1][1] * mass.y + ata[1][2] * mass.z),
        z: atb.z - (ata[2][0] * mass.x + ata[2][1] * mass.y + ata[2][2] * mass.z),
    };

    let (lambda, v) = jacobi_eigen(ata);
    let cutoff = lambda.iter().fold(0.0f64, |m, l| m.max(l.abs())) * QEF_RANK_THRESHOLD;

    let mut offset = Vec3::ZERO;
    for i in 0..3 {
        if lambda[i].abs() <= cutoff {
            continue;
        }
        let (cx, cy, cz) = (v[0][i], v[1][i], v[2][i]);
        let s = (cx * residual.x + cy * residual.y + cz * residual.z) / lambda[i];
        offset.x += s * cx;
        offset.y += s * cy;
        offset.z += s * cz;
    }

    if !offset.is_finite() {
        return clamp_to_cell(mass, min, size);
    }
    clamp_to_cell(
        Vec3 {
            x: mass.x + offset.x,
            y: mass.y + offset.y,
            z: mass.z + offset.z,
        },
        min,
        size,
    )
}

#[inline(always)]
fn clamp_to_cell(position: Vec3, min: Vec3, size: f64) -> Vec3 {
    Vec3 {
        x: position.x.clamp(min.x, min.x + size),
        y: position.y.clamp(min.y, min.y + size),
        z: position.z.clamp(min.z, min.z + size),
    }
}

/// Calculate the eigenvalues and eigenvectors of a symmetric 3x3 matrix using Jacobi's method
fn jacobi_eigen(mut a: [[f64; 3]; 3]) -> ([f64; 3], [[f64; 3]; 3]) {
    const PAIRS: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
    let mut v = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];

    for _ in 0..JACOBI_SWEEPS {
        let off: f64 = PAIRS.iter().map(|&(p, q)| a[p][q] * a[p][q]).sum();
        if off <= JACOBI_EPSILON {
            break;
        }
        for &(p, q) in PAIRS.iter() {
            if a[p][q].abs() <= JACOBI_EPSILON {
                continue;
            }
            let r = 3 - p - q; // the index the rotation leaves alone

            // Rotation that zeroes a[p][q]; the smaller root keeps the rotation minimal
            let theta = (a[q][q] - a[p][p]) / (2.0 * a[p][q]);
            let sign = if theta >= 0.0 { 1.0 } else { -1.0 };
            let t = sign / (theta.abs() + (theta * theta + 1.0).sqrt());
            let c = 1.0 / (t * t + 1.0).sqrt();
            let s = t * c;

            let (app, aqq, apq) = (a[p][p], a[q][q], a[p][q]);
            a[p][p] = c * c * app - 2.0 * s * c * apq + s * s * aqq;
            a[q][q] = s * s * app + 2.0 * s * c * apq + c * c * aqq;
            a[p][q] = 0.0;
            a[q][p] = 0.0;

            let (apr, aqr) = (a[p][r], a[q][r]);
            a[p][r] = c * apr - s * aqr;
            a[r][p] = a[p][r];
            a[q][r] = s * apr + c * aqr;
            a[r][q] = a[q][r];

            for row in v.iter_mut() {
                let (vp, vq) = (row[p], row[q]);
                row[p] = c * vp - s * vq;
                row[q] = s * vp + c * vq;
            }
        }
    }
    ([a[0][0], a[1][1], a[2][2]], v)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn hit(p: [f64; 3], n: [f64; 3]) -> Intersection {
        let len = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
        Intersection {
            position: Vec3 {
                x: p[0],
                y: p[1],
                z: p[2],
            },
            normal: Vec3 {
                x: n[0] / len,
                y: n[1] / len,
                z: n[2] / len,
            },
        }
    }

    fn solve(hits: &[Intersection]) -> Vec3 {
        solve_qef(hits, Vec3::ZERO, 1.0)
    }

    fn assert_close(got: Vec3, want: [f64; 3]) {
        let d = [got.x - want[0], got.y - want[1], got.z - want[2]];
        let err = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
        assert!(
            err < 1e-9,
            "got ({}, {}, {}), want ({}, {}, {})",
            got.x,
            got.y,
            got.z,
            want[0],
            want[1],
            want[2]
        );
    }

    #[test]
    fn jacobi_diagonalises_a_symmetric_matrix() {
        let a = [[2.0, 1.0, 0.0], [1.0, 2.0, 0.0], [0.0, 0.0, 5.0]];
        let (lambda, v) = jacobi_eigen(a);
        let mut sorted = lambda;
        sorted.sort_by(|x, y| x.partial_cmp(y).unwrap());
        assert!((sorted[0] - 1.0).abs() < 1e-12, "{sorted:?}");
        assert!((sorted[1] - 3.0).abs() < 1e-12, "{sorted:?}");
        assert!((sorted[2] - 5.0).abs() < 1e-12, "{sorted:?}");

        // V diag(lambda) V^T reproduces A
        // Expect the eigenvectors match their eigenvalues
        for i in 0..3 {
            for j in 0..3 {
                let sum: f64 = (0..3).map(|k| v[i][k] * lambda[k] * v[j][k]).sum();
                assert!((sum - a[i][j]).abs() < 1e-12, "entry {i},{j}: {sum}");
            }
        }
    }

    /// Rank 3 Corner testing
    #[test]
    fn corner_is_solved_exactly() {
        let v = solve(&[
            hit([0.25, 0.5, 0.5], [1.0, 0.0, 0.0]),
            hit([0.5, 0.75, 0.5], [0.0, 1.0, 0.0]),
            hit([0.5, 0.5, 0.6], [0.0, 0.0, 1.0]),
        ]);
        assert_close(v, [0.25, 0.75, 0.6]);
    }

    /// Rank 2: a crease.
    /// The determinant test rejected this case and rounded the edge off
    /// The vertex must now sit on the crease line (x = z = 0.25) and keep the mass point along it
    #[test]
    fn crease_lands_on_the_edge() {
        let v = solve(&[
            hit([0.25, 0.1, 0.5], [1.0, 0.0, 0.0]),
            hit([0.25, 0.9, 0.5], [1.0, 0.0, 0.0]),
            hit([0.5, 0.2, 0.25], [0.0, 0.0, 1.0]),
            hit([0.5, 0.8, 0.25], [0.0, 0.0, 1.0]),
        ]);
        assert_close(v, [0.25, 0.5, 0.25]);
    }

    /// Rank 1: flat plane
    /// The vertex must sit on the plane and keep the mass point along it
    #[test]
    fn flat_plane_keeps_the_mass_point_in_plane() {
        let v = solve(&[
            hit([0.4, 0.2, 0.2], [1.0, 0.0, 0.0]),
            hit([0.4, 0.8, 0.2], [1.0, 0.0, 0.0]),
            hit([0.4, 0.2, 0.8], [1.0, 0.0, 0.0]),
            hit([0.4, 0.8, 0.8], [1.0, 0.0, 0.0]),
        ]);
        assert_close(v, [0.4, 0.5, 0.5]);
    }

    #[test]
    fn zero_normals_fall_back_to_the_mass_point() {
        let hits = [
            Intersection {
                position: Vec3 {
                    x: 0.2,
                    y: 0.4,
                    z: 0.6,
                },
                normal: Vec3::ZERO,
            },
            Intersection {
                position: Vec3 {
                    x: 0.4,
                    y: 0.6,
                    z: 0.8,
                },
                normal: Vec3::ZERO,
            },
        ];
        assert_close(solve(&hits), [0.3, 0.5, 0.7]);
    }

    /// A grazing two-plane intersection drives the exact solve far outside the cell
    /// clamping keeps the vertex dual to its own cell
    #[test]
    fn far_solution_is_clamped_into_the_cell() {
        let v = solve(&[
            hit([0.5, 0.5, 0.5], [1.0, 0.0, 0.0]),
            hit([0.5, 0.5, 0.5], [1.0, 1e-7, 0.0]),
            hit([0.5, 0.9, 0.5], [0.0, 1.0, 0.0]),
        ]);
        assert!(v.x >= 0.0 && v.x <= 1.0, "x = {}", v.x);
        assert!(v.y >= 0.0 && v.y <= 1.0, "y = {}", v.y);
        assert!(v.z >= 0.0 && v.z <= 1.0, "z = {}", v.z);
    }

    #[test]
    fn large_coordinates_keep_precision() {
        let base = 1.0e6;
        let min = Vec3 {
            x: base,
            y: base,
            z: base,
        };
        let v = solve_qef(
            &[
                hit([base + 0.25, base + 0.5, base + 0.5], [1.0, 0.0, 0.0]),
                hit([base + 0.5, base + 0.75, base + 0.5], [0.0, 1.0, 0.0]),
                hit([base + 0.5, base + 0.5, base + 0.6], [0.0, 0.0, 1.0]),
            ],
            min,
            1.0,
        );
        assert!((v.x - (base + 0.25)).abs() < 1e-6, "x = {}", v.x);
        assert!((v.y - (base + 0.75)).abs() < 1e-6, "y = {}", v.y);
        assert!((v.z - (base + 0.6)).abs() < 1e-6, "z = {}", v.z);
    }

    /// A non-finite sample poisons Ata
    /// The vertex must still be a usable position in the cell
    #[test]
    fn non_finite_input_stays_in_the_cell() {
        let v = solve(&[
            hit([0.3, 0.4, 0.5], [1.0, 0.0, 0.0]),
            Intersection {
                position: Vec3 {
                    x: 0.5,
                    y: 0.5,
                    z: 0.5,
                },
                normal: Vec3 {
                    x: f64::NAN,
                    y: 0.0,
                    z: 1.0,
                },
            },
        ]);
        assert!(v.x.is_finite() && v.y.is_finite() && v.z.is_finite());
        assert!(v.x >= 0.0 && v.x <= 1.0, "x = {}", v.x);
    }
}
