import * as THREE from 'three';

type ProjectionCamera = THREE.PerspectiveCamera | THREE.OrthographicCamera;

// Pixel on the WebGL framebuffer (not CSS pixels)
type Pixel = { px: number; py: number };

// Fallbacks for raycasts done without a projection camera to read near/far from
const FALLBACK_RAY_NEAR = 0.01;
const FALLBACK_RAY_FAR = 5000;

function isProjectionCamera(camera: THREE.Camera): camera is ProjectionCamera {
  return camera instanceof THREE.PerspectiveCamera || camera instanceof THREE.OrthographicCamera;
}

// Encodes a 24-bit id as an RGB color so it can be read back from a single pixel
function colorForId(id: number): THREE.Color {
  return new THREE.Color((id & 0xff) / 255, ((id >> 8) & 0xff) / 255, ((id >> 16) & 0xff) / 255);
}

function decodeId(pixel: Uint8Array): number {
  return pixel[0] | (pixel[1] << 8) | (pixel[2] << 16);
}

// Converts a client-space event position into a framebuffer pixel, or null when it falls outside the canvas
function pixelFromClient(gl: THREE.WebGLRenderer, clientX: number, clientY: number): Pixel | null {
  const rect = gl.domElement.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;

  const { width, height } = gl.domElement;
  const px = Math.floor(((clientX - rect.left) / rect.width) * width);
  const py = Math.floor(((clientY - rect.top) / rect.height) * height);
  if (px < 0 || py < 0 || px >= width || py >= height) return null;

  return { px, py };
}

// Store owner of each mesh by id-encoding
class MeshRegistry {
  private ownerByMesh = new Map<THREE.Mesh, string>();
  private idByOwner = new Map<string, number>();
  private ownerById = new Map<number, string>();
  private materialByOwner = new Map<string, THREE.MeshBasicMaterial>();
  private nextId = 1;

  get count() {
    return this.ownerByMesh.size;
  }

  register(ownerId: string, mesh: THREE.Mesh) {
    if (!this.idByOwner.has(ownerId)) {
      const id = this.nextId++;
      this.idByOwner.set(ownerId, id);
      this.ownerById.set(id, ownerId);
    }
    this.ownerByMesh.set(mesh, ownerId);
  }

  removeMesh(mesh: THREE.Mesh) {
    this.ownerByMesh.delete(mesh);
  }

  removeOwner(ownerId: string) {
    for (const [mesh, owner] of this.ownerByMesh) {
      if (owner === ownerId) this.ownerByMesh.delete(mesh);
    }
  }

  ownerOf(mesh: THREE.Mesh): string | undefined {
    return this.ownerByMesh.get(mesh);
  }

  ownerForId(id: number): string | null {
    return this.ownerById.get(id) ?? null;
  }

  // Visible registered meshes, optionally narrowed to a single owner
  visibleMeshes(ownerId?: string): THREE.Mesh[] {
    const meshes: THREE.Mesh[] = [];
    for (const [mesh, owner] of this.ownerByMesh) {
      if (mesh.visible && (ownerId === undefined || owner === ownerId)) meshes.push(mesh);
    }
    return meshes;
  }

  // Material whose flat color encodes the owner's id; cached per owner
  idMaterialFor(ownerId: string): THREE.MeshBasicMaterial {
    let material = this.materialByOwner.get(ownerId);
    if (!material) {
      material = new THREE.MeshBasicMaterial({
        color: colorForId(this.idByOwner.get(ownerId)!),
        side: THREE.DoubleSide,
        toneMapped: false,
      });
      this.materialByOwner.set(ownerId, material);
    }
    return material;
  }
}

// Captures the renderer settings the id pass overwrites so they can be put back
class RendererState {
  private readonly clearColor = new THREE.Color();
  private target: THREE.WebGLRenderTarget | null = null;
  private colorSpace: string = THREE.SRGBColorSpace;
  private toneMapping: THREE.ToneMapping = THREE.NoToneMapping;
  private autoClear = true;
  private clearAlpha = 1;

  capture(gl: THREE.WebGLRenderer) {
    this.target = gl.getRenderTarget();
    this.colorSpace = gl.outputColorSpace || THREE.SRGBColorSpace;
    this.toneMapping = gl.toneMapping;
    this.autoClear = gl.autoClear;
    this.clearAlpha = gl.getClearAlpha();
    gl.getClearColor(this.clearColor);
  }

  restore(gl: THREE.WebGLRenderer) {
    gl.setRenderTarget(this.target);
    this.setColorSpace(gl, this.colorSpace);
    gl.toneMapping = this.toneMapping;
    gl.autoClear = this.autoClear;
    gl.setClearColor(this.clearColor, this.clearAlpha);
  }

  setColorSpace(gl: THREE.WebGLRenderer, colorSpace: string) {
    try {
      gl.outputColorSpace = colorSpace;
    } catch {
      console.warn(`Error in get ColorSpace: ${colorSpace}`);
    }
  }
}

// Pick 3D objects by rendering to an offscreen buffer with unique colors encoding their owner IDs
// Allow for both simple owner ID picking and full point picking with raycasting
class Picker3D {
  private readonly registry = new MeshRegistry();
  private readonly renderTarget = new THREE.WebGLRenderTarget(1, 1);
  private readonly pixelBuffer = new Uint8Array(4);
  private readonly scratchScene = new THREE.Scene();
  private readonly raycaster = new THREE.Raycaster();
  private readonly rendererState = new RendererState();

  // Valid only within one synchronous hit-test pass
  // HitTestManager.collectInto() calls invalidate() once per hit()/hitAll() call
  // Every strategy sharing a pixel reuses one GPU readback instead of each triggering its own offscreen render
  private cache: (Pixel & { ownerId: string | null }) | null = null;

  invalidate() {
    this.cache = null;
  }

  registerMesh(ownerId: string, mesh: THREE.Mesh) {
    this.registry.register(ownerId, mesh);
  }

  unregisterMesh(mesh: THREE.Mesh) {
    this.registry.removeMesh(mesh);
  }

  unregisterOwner(ownerId: string) {
    this.registry.removeOwner(ownerId);
  }

  get meshCount() {
    return this.registry.count;
  }

  // Picks the owner id under the given screen pixel, or null if nothing is hit
  pickOwnerId(
    gl: THREE.WebGLRenderer,
    camera: THREE.Camera,
    clientX: number,
    clientY: number,
  ): string | null {
    const meshes = this.registry.visibleMeshes();
    if (meshes.length === 0 || !isProjectionCamera(camera)) return null;

    const pixel = pixelFromClient(gl, clientX, clientY);
    if (!pixel) return null;

    if (this.cache && this.cache.px === pixel.px && this.cache.py === pixel.py) {
      return this.cache.ownerId;
    }

    const id = this.renderIdPass(gl, camera, pixel, meshes);
    const ownerId = id === 0 ? null : this.registry.ownerForId(id);
    this.cache = { ...pixel, ownerId };
    return ownerId;
  }

  // Renders the given meshes with their id materials into a 1x1 target aimed at `pixel`,
  // returning the decoded owner id (0 when the pixel is empty)
  private renderIdPass(
    gl: THREE.WebGLRenderer,
    camera: ProjectionCamera,
    { px, py }: Pixel,
    meshes: THREE.Mesh[],
  ): number {
    const { width, height } = gl.domElement;
    const restoreMeshes = meshes.map((mesh) => this.moveToScratchScene(mesh));
    this.rendererState.capture(gl);

    const previousView = camera.view?.enabled ? { ...camera.view } : null;
    const perspective = camera instanceof THREE.PerspectiveCamera ? camera : null;
    const previousAspect = perspective?.aspect ?? 0;

    try {
      this.rendererState.setColorSpace(gl, THREE.LinearSRGBColorSpace);
      gl.toneMapping = THREE.NoToneMapping;
      gl.autoClear = true;
      const shiftX = previousView ? (previousView.offsetX / previousView.fullWidth) * width : 0;
      const shiftY = previousView ? (previousView.offsetY / previousView.fullHeight) * height : 0;
      camera.setViewOffset(width, height, shiftX + px, shiftY + py, 1, 1);

      gl.setRenderTarget(this.renderTarget);
      gl.setClearColor(0x000000, 1);
      gl.clear(true, true, true);
      gl.render(this.scratchScene, camera);
      gl.readRenderTargetPixels(this.renderTarget, 0, 0, 1, 1, this.pixelBuffer);

      return decodeId(this.pixelBuffer);
    } finally {
      // Restore meshes to their original parents and materials
      restoreMeshes.forEach((restore) => restore());

      // setViewOffset recomputes from the restored full size
      // clearViewOffset leaves the framebuffer ratio behind
      if (perspective) perspective.aspect = previousAspect;
      if (previousView) {
        camera.setViewOffset(
          previousView.fullWidth,
          previousView.fullHeight,
          previousView.offsetX,
          previousView.offsetY,
          previousView.width,
          previousView.height,
        );
      } else {
        camera.clearViewOffset();
      }
      this.rendererState.restore(gl);
    }
  }

  // Reparents a mesh into the scratch scene under its id material, returning the undo
  private moveToScratchScene(mesh: THREE.Mesh): () => void {
    const parent = mesh.parent;
    const material = mesh.material;

    mesh.material = this.registry.idMaterialFor(this.registry.ownerOf(mesh)!);
    // Use matrixAutoUpdate for scratch render but restore it afterward -> mesh continue to be animated normally
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(mesh.matrixWorld);
    this.scratchScene.add(mesh);

    return () => {
      mesh.matrixAutoUpdate = true;
      mesh.material = material;
      if (parent) parent.add(mesh);
    };
  }

  // Full pick: owner id + the exact surface point, via a CPU raycast bounded to one owner's meshes
  pickPoint(
    gl: THREE.WebGLRenderer,
    camera: THREE.Camera,
    clientX: number,
    clientY: number,
    ray: THREE.Ray,
  ): { ownerId: string; point: THREE.Vector3 } | null {
    const ownerId = this.pickOwnerId(gl, camera, clientX, clientY);
    if (!ownerId) return null;

    const point = this.raycastOwner(ownerId, ray, camera);
    return point ? { ownerId, point } : null;
  }

  raycastOwner(ownerId: string, ray: THREE.Ray, camera?: THREE.Camera): THREE.Vector3 | null {
    const ownerMeshes = this.registry.visibleMeshes(ownerId);
    if (ownerMeshes.length === 0) return null;

    const projection = camera && isProjectionCamera(camera) ? camera : null;
    this.raycaster.ray.copy(ray);
    this.raycaster.near = projection ? projection.near : FALLBACK_RAY_NEAR;
    this.raycaster.far = projection ? projection.far : FALLBACK_RAY_FAR;

    const hits = this.raycaster.intersectObjects(ownerMeshes, false);
    return hits.length > 0 ? hits[0].point : null;
  }

  // Converts a world-space point into the owner's logical/math space via any one of its registered meshes
  // Returns null only when the owner has no live mesh to convert with
  worldPointToLogical(ownerId: string, worldPoint: THREE.Vector3): THREE.Vector3 | null {
    const [mesh] = this.registry.visibleMeshes(ownerId);
    return mesh ? mesh.worldToLocal(worldPoint.clone()) : null;
  }

  nearestVertexOnOwnerMesh(ownerId: string, x: number, y: number, z: number): THREE.Vector3 | null {
    return this.locateNearestVertex(ownerId, x, y, z)?.vertex ?? null;
  }

  // Surface normal at the vertex nearest position
  nearestVertexNormal(ownerId: string, x: number, y: number, z: number): THREE.Vector3 | null {
    const found = this.locateNearestVertex(ownerId, x, y, z);
    if (!found) return null;

    const normalAttr = found.mesh.geometry.getAttribute('normal');
    if (!normalAttr) return null;

    return new THREE.Vector3().fromBufferAttribute(normalAttr, found.vertexIndex).normalize();
  }

  // Nearest drawn vertex across all of an owner's meshes kept in logical
  private locateNearestVertex(
    ownerId: string,
    x: number,
    y: number,
    z: number,
  ): { mesh: THREE.Mesh; vertex: THREE.Vector3; vertexIndex: number } | null {
    const target = new THREE.Vector3(x, y, z);
    let best: {
      mesh: THREE.Mesh;
      vertex: THREE.Vector3;
      vertexIndex: number;
      distSq: number;
    } | null = null;

    for (const mesh of this.registry.visibleMeshes(ownerId)) {
      if (mesh.geometry.drawRange.count <= 0) continue;

      const candidate = nearestVertexOnMesh(mesh, target);
      if (candidate && (!best || candidate.distSq < best.distSq)) best = { mesh, ...candidate };
    }

    return best;
  }
}

// Nearest drawn vertex of one mesh to a world-space target, returned in the mesh's local space
function nearestVertexOnMesh(
  mesh: THREE.Mesh,
  target: THREE.Vector3,
): { vertex: THREE.Vector3; vertexIndex: number; distSq: number } | null {
  const position = mesh.geometry.getAttribute('position');
  if (!position) return null;
  const index = mesh.geometry.getIndex();

  // Transform the target point into the local space of the mesh
  const localTarget = target
    .clone()
    .applyMatrix4(new THREE.Matrix4().copy(mesh.matrixWorld).invert());

  const { start, count } = mesh.geometry.drawRange;
  const end = Math.min(start + count, index ? index.count : position.count);
  const checkedVertex = index ? new Set<number>() : null;

  // Scratch vector to avoid allocations in the inner loop
  const vertex = new THREE.Vector3();
  let best: { vertex: THREE.Vector3; vertexIndex: number; distSq: number } | null = null;

  for (let i = start; i < end; i++) {
    const vertexIndex = index ? index.getX(i) : i;
    if (checkedVertex?.has(vertexIndex)) continue;
    checkedVertex?.add(vertexIndex);

    vertex.fromBufferAttribute(position, vertexIndex);
    const distSq = vertex.distanceToSquared(localTarget);
    if (!best || distSq < best.distSq) best = { vertex: vertex.clone(), vertexIndex, distSq };
  }

  return best;
}

export const picker3D = new Picker3D();
