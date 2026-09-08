import { buildExpression } from '@/core/math';
import { Implicit3DSolver } from '@/core/solvers/3DSolver';
import { ImplicitSolver } from '@/core/solvers/ImplicitSolver';

// remove functions to avoid postMessage cloning issues (Should We need this?)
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
      console.log(result);

      const plainLines = result.lines.map(([start, end]: any) => [
        [start.x, start.y, start.z],
        [end.x, end.y, end.z],
      ]);

      const cleanedRoot = cleanQuadtree(result.root);
      self.postMessage({
        type: '2D',
        data: { lines: plainLines, root: cleanedRoot },
      });
    }
  } catch (error) {
    self.postMessage({ type: 'ERROR', error });
  }
};
