import { buildExpression } from '../math';
import { Implicit3DSolver, ImplicitSolver } from '../solvers';

const cleanQuadtree = (node: any): any => {
  return {
    x: node.x,
    y: node.y,
    size: node.size,
    depth: node.depth,
    children: node.children?.map((child: any) => cleanQuadtree(child)) || [],
  };
};

self.onmessage = (event: MessageEvent) => {
  const { definition, is3D, bounds, zoom } = event.data;

  try {
    const processedExpr = buildExpression(definition, is3D);
    if (is3D) {
      const solver = new Implicit3DSolver(processedExpr);
      const meshData = solver.solve(bounds);
      (self as unknown as Worker).postMessage({ type: '3D', data: meshData }, [
        meshData.verticePositions.buffer,
        meshData.normals.buffer,
        meshData.indices.buffer,
      ]);
    } else {
      const solver = new ImplicitSolver(processedExpr);
      const result = solver.solve(bounds, zoom);

      const positions = new Float32Array(result.lines.length * 6);

      for (let i = 0; i < result.lines.length; i++) {
        const [start, end] = result.lines[i];
        const offset = i * 6;
        positions[offset + 0] = start.x;
        positions[offset + 1] = start.y;
        positions[offset + 2] = start.z || 0;
        positions[offset + 3] = end.x;
        positions[offset + 4] = end.y;
        positions[offset + 5] = end.z || 0;
      }

      const cleanedRoot = cleanQuadtree(result.root);
      self.postMessage({
        type: '2D',
        data: { positions, root: cleanedRoot },
      });
    }
  } catch (error) {
    self.postMessage({ type: 'ERROR', error });
  }
};
