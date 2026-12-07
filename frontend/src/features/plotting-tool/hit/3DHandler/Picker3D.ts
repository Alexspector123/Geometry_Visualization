import * as THREE from 'three';

// Pick 3D objects by rendering to an offscreen buffer with unique colors encoding their owner IDs
// Allow for both simple owner ID picking and full point picking with raycasting
class Picker3D {
  private meshes: THREE.Mesh[] = [];
  private ownerByMesh = new Map<THREE.Mesh, string>();
  private idByOwner = new Map<string, number>();
  private ownerById = new Map<number, string>();
  private idMaterialByOwner = new Map<string, THREE.MeshBasicMaterial>();
  private nextId = 1;

  private readonly renderTarget = new THREE.WebGLRenderTarget(1, 1);
  private readonly pixelBuffer = new Uint8Array(4);
  private readonly scratchScene = new THREE.Scene();
  private readonly raycaster = new THREE.Raycaster();

  // Valid only within one synchronous hit-test pass: HitTestManager.collectInto() calls
  // invalidate() once per hit()/hitAll() call, so every strategy sharing a pixel reuses one
  // GPU readback instead of each triggering its own offscreen render.
  private cache: { px: number; py: number; ownerId: string | null } | null = null;

  invalidate() {
    this.cache = null;
  }

  registerMesh(ownerId: string, mesh: THREE.Mesh) {
    if (!this.idByOwner.has(ownerId)) {
      const id = this.nextId++;
      this.idByOwner.set(ownerId, id);
      this.ownerById.set(id, ownerId);
    }
    this.ownerByMesh.set(mesh, ownerId);
    if (!this.meshes.includes(mesh)) this.meshes.push(mesh);
  }

  unregisterMesh(mesh: THREE.Mesh) {
    this.ownerByMesh.delete(mesh);
    this.meshes = this.meshes.filter((m) => m !== mesh);
  }

  unregisterOwner(ownerId: string) {
    this.meshes = this.meshes.filter((m) => this.ownerByMesh.get(m) !== ownerId);
    for (const [mesh, owner] of [...this.ownerByMesh]) {
      if (owner === ownerId) this.ownerByMesh.delete(mesh);
    }
  }

  get meshCount() {
    return this.meshes.length;
  }

  // Returns a THREE.MeshBasicMaterial that encodes the given ownerId as an RGB color
  private idMaterialFor(ownerId: string): THREE.MeshBasicMaterial {
    let mat = this.idMaterialByOwner.get(ownerId);
    if (!mat) {
      const id = this.idByOwner.get(ownerId)!;
      const color = new THREE.Color(
        (id & 0xff) / 255,
        ((id >> 8) & 0xff) / 255,
        ((id >> 16) & 0xff) / 255,
      );
      mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false });
      this.idMaterialByOwner.set(ownerId, mat);
    }
    return mat;
  }

  // Picks the owner id under the given screen pixel, or null if nothing is hit
  pickOwnerId(
    gl: THREE.WebGLRenderer,
    camera: THREE.Camera,
    clientX: number,
    clientY: number,
  ): string | null {
    const liveMeshes = this.meshes.filter((m) => m.visible);
    if (liveMeshes.length === 0) return null;
    if (
      !(camera instanceof THREE.PerspectiveCamera || camera instanceof THREE.OrthographicCamera)
    ) {
      return null;
    }

    const boundingRect = gl.domElement.getBoundingClientRect();
    if (boundingRect.width === 0 || boundingRect.height === 0) return null;

    const framebufferWidth = gl.domElement.width;
    const framebufferHeight = gl.domElement.height;
    const px = Math.floor(((clientX - boundingRect.left) / boundingRect.width) * framebufferWidth);
    const py = Math.floor(((clientY - boundingRect.top) / boundingRect.height) * framebufferHeight);
    if (px < 0 || py < 0 || px >= framebufferWidth || py >= framebufferHeight) return null;

    if (this.cache && this.cache.px === px && this.cache.py === py) return this.cache.ownerId;

    const prevTarget = gl.getRenderTarget();
    const prevColorSpace = gl.outputColorSpace;
    const prevToneMapping = gl.toneMapping;
    const prevAutoClear = gl.autoClear;
    const parents = new Map<THREE.Mesh, THREE.Object3D | null>();
    const materials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
    const viewOffsetCamera = camera as THREE.PerspectiveCamera | THREE.OrthographicCamera;

    let decodedId = 0;
    try {
      gl.outputColorSpace = THREE.NoColorSpace;
      gl.toneMapping = THREE.NoToneMapping;
      gl.autoClear = true;
      viewOffsetCamera.setViewOffset(framebufferWidth, framebufferHeight, px, py, 1, 1);

      for (const mesh of liveMeshes) {
        parents.set(mesh, mesh.parent);
        materials.set(mesh, mesh.material);
        mesh.material = this.idMaterialFor(this.ownerByMesh.get(mesh)!);
        // Use matrixAutoUpdate for scratch render but restore it afterward -> mesh continue to be animated normally
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(mesh.matrixWorld);
        this.scratchScene.add(mesh);
      }

      gl.setRenderTarget(this.renderTarget);
      gl.setClearColor(0x000000, 1);
      gl.clear(true, true, true);
      gl.render(this.scratchScene, viewOffsetCamera);
      gl.readRenderTargetPixels(this.renderTarget, 0, 0, 1, 1, this.pixelBuffer);

      decodedId = this.pixelBuffer[0] | (this.pixelBuffer[1] << 8) | (this.pixelBuffer[2] << 16);
    } finally {
      // Restore meshes to their original parents, materials and restore camera view offset
      for (const mesh of liveMeshes) {
        mesh.matrixAutoUpdate = true;
        const parent = parents.get(mesh);
        if (parent) parent.add(mesh);
        const material = materials.get(mesh);
        if (material) mesh.material = material;
      }
      viewOffsetCamera.clearViewOffset();
      gl.setRenderTarget(prevTarget);
      gl.outputColorSpace = prevColorSpace;
      gl.toneMapping = prevToneMapping;
      gl.autoClear = prevAutoClear;
    }

    const ownerId = decodedId === 0 ? null : this.ownerById.get(decodedId) ?? null;
    this.cache = { px, py, ownerId };
    return ownerId;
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
    if (!point) return null;

    return { ownerId, point };
  }

  raycastOwner(ownerId: string, ray: THREE.Ray, camera?: THREE.Camera): THREE.Vector3 | null {
    const ownerMeshes = this.meshes.filter((m) => m.visible && this.ownerByMesh.get(m) === ownerId);
    if (ownerMeshes.length === 0) return null;

    const hasNearFar =
      camera instanceof THREE.PerspectiveCamera || camera instanceof THREE.OrthographicCamera;
    this.raycaster.ray.copy(ray);
    this.raycaster.near = hasNearFar ? camera.near : 0.01;
    this.raycaster.far = hasNearFar ? camera.far : 5000;
    const hits = this.raycaster.intersectObjects(ownerMeshes, false);
    return hits.length > 0 ? hits[0].point : null;
  }

  nearestVertexOnOwnerMesh(ownerId: string, x: number, y: number, z: number): THREE.Vector3 | null {
    const ownerMeshes = this.meshes.filter(
      (m) => m.visible && m.geometry.drawRange.count > 0 && this.ownerByMesh.get(m) === ownerId,
    );
    if (ownerMeshes.length === 0) return null;

    const target = new THREE.Vector3(x, y, z);
    const localTarget = new THREE.Vector3();
    // Scratch variables to avoid allocations in the inner loop
    const invMatrix = new THREE.Matrix4();
    const vertex = new THREE.Vector3();
    let bestVertex: THREE.Vector3 | null = null;
    let bestMesh: THREE.Mesh | null = null;
    let bestDistSq = Infinity;

    for (const mesh of ownerMeshes) {
      const position = mesh.geometry.getAttribute('position');
      if (!position) continue;
      const index = mesh.geometry.getIndex();

      // Transform the target point into the local space of the mesh
      invMatrix.copy(mesh.matrixWorld).invert();
      localTarget.copy(target).applyMatrix4(invMatrix);

      const { start, count } = mesh.geometry.drawRange;
      const end = index
        ? Math.min(start + count, index.count)
        : Math.min(start + count, position.count);
      const checkedVertex = index ? new Set<number>() : null;

      for (let i = start; i < end; i++) {
        const vertexIndex = index ? index.getX(i) : i;
        if (checkedVertex?.has(vertexIndex)) continue;
        checkedVertex?.add(vertexIndex);

        vertex.fromBufferAttribute(position, vertexIndex);
        const distSq = vertex.distanceToSquared(localTarget);
        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          bestVertex = vertex.clone();
          bestMesh = mesh;
        }
      }
    }

    return bestVertex && bestMesh ? bestVertex.applyMatrix4(bestMesh.matrixWorld) : null;
  }
}

export const picker3D = new Picker3D();
