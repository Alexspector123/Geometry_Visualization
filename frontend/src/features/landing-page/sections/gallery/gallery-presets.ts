export interface IPreset {
  name: string;
  expression: string;
  kind: string;
  tags: string[];
  note: string;
}

export const presets2D: IPreset[] = [
  {
    name: 'Circle',
    expression: 'x^2 + y^2 - 4',
    kind: 'Conic · degree 2',
    tags: ['closed', 'genus 0'],
    note: 'The simplest level set — every gradient points straight outward from the origin.',
  },
  {
    name: 'Ellipse',
    expression: 'x^2 / 4 + y^2 - 1',
    kind: 'Conic · degree 2',
    tags: ['closed', 'anisotropic'],
    note: 'Weighting one axis more than the other stretches the same circle into an ellipse.',
  },
  {
    name: 'Hyperbola',
    expression: 'x^2 - y^2 - 1',
    kind: 'Conic · degree 2',
    tags: ['open', 'two branches'],
    note: 'One sign flip turns a closed curve into two unbounded branches.',
  },
  {
    name: 'Lemniscate of Bernoulli',
    expression: '(x^2 + y^2)^2 - 2 * (x^2 - y^2)',
    kind: 'Quartic · degree 4',
    tags: ['figure-8', 'self-intersecting'],
    note: 'The curve crosses itself at the origin — one cell straddles two sign changes at once.',
  },
  {
    name: 'Folium of Descartes',
    expression: 'x^3 + y^3 - 3 * x * y',
    kind: 'Cubic · degree 3',
    tags: ['loop', 'asymptote'],
    note: 'Descartes, 1638. The loop and the diagonal asymptote fall out of the same cubic.',
  },
  {
    name: 'Cosine band',
    expression: 'y - cos(x) * 1.5',
    kind: 'Explicit · trigonometric',
    tags: ['periodic', 'unbounded'],
    note: 'Not implicit at all — y is simply solved for, the degenerate case of the same solver.',
  },
  {
    name: 'Sin band',
    expression: 'y - sin(x) * 1.5',
    kind: 'Explicit · trigonometric',
    tags: ['periodic', 'unbounded'],
    note: 'Not implicit at all — y is simply solved for, the degenerate case of the same solver.',
  },
];

export const presets3D: IPreset[] = [
  {
    name: 'Sphere',
    expression: 'x^2 + y^2 + z^2 - 4',
    kind: 'Quadric · degree 2',
    tags: ['genus 0', 'closed'],
    note: 'The canonical smoke test: a single convex shell, exact normals everywhere.',
  },
  {
    name: 'Torus',
    expression: '(x^2 + y^2 + z^2 + 8)^2 - 36 * (x^2 + y^2)',
    kind: 'Quartic · degree 4',
    tags: ['genus 1', 'R=3, r=1'],
    note: 'Expanded form avoids a square root, so interval bounds stay tight.',
  },
  {
    name: 'Gyroid',
    expression: 'sin(x)*cos(y) + sin(y)*cos(z) + sin(z)*cos(x)',
    kind: 'Triply periodic minimal surface',
    tags: ['infinite', 'non-orientable cells'],
    note: 'Schoen 1970. Stresses the octree: every cell near the lattice contains a root.',
  },
  {
    name: 'Schwarz P',
    expression: 'cos(x) + cos(y) + cos(z)',
    kind: 'Minimal surface · periodic',
    tags: ['cubic cell', 'separating'],
    note: 'Partitions space into two congruent labyrinths — a clean watertightness test.',
  },
  {
    name: 'Schwarz D (diamond)',
    expression:
      'sin(x)*sin(y)*sin(z) + sin(x)*cos(y)*cos(z) + cos(x)*sin(y)*cos(z) + cos(x)*cos(y)*sin(z)',
    kind: 'Minimal surface · periodic',
    tags: ['tetrahedral', 'thin features'],
    note: 'Narrow necks expose under-sampling at low octree depth.',
  },
  {
    name: 'Cayley cubic',
    expression: '4 * (x^2 + y^2 + z^2) + 16 * x * y * z - 1',
    kind: 'Cubic · 4 nodal points',
    tags: ['singular', 'degree 3'],
    note: 'Four isolated singularities: QEF rank detection decides the vertex placement.',
  },
  {
    name: 'Goursat quartic',
    expression: 'x^4 + y^4 + z^4 - 2',
    kind: 'Quartic · degree 4',
    tags: ['convex', 'flat faces'],
    note: 'Near-planar regions with high curvature edges — ideal for QEF sharpness.',
  },
  {
    name: 'Heart surface',
    expression: '(2*x^2 + y^2 + z^2 - 1)^3 - 0.1 * x^2 * z^3 - y^2 * z^3',
    kind: 'Sextic · degree 6',
    tags: ['crease', 'genus 0'],
    note: 'Taubin 1993. A sharp crease at the top tests edge-vertex root refinement.',
  },
];
