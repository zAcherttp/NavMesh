Below is a **manual local setup plan** for your first prototype:

> **Campus NavMesh Lab**
> React + Astryx + StyleX + Three.js + custom TypeScript navmesh/pathfinding engine.

I’ll assume you want a **client-side Vite app**, not Next.js, because this is a 3D/editor-style prototype with no backend. StyleX has official Vite + React guidance using `@stylexjs/unplugin`, and React Three Fiber’s docs also show Vite working out of the box. ([stylexjs.com][1])

---

## 0. Prerequisites

Install:

```bash
node -v
pnpm -v
git --version
```

Recommended:

```txt
Node.js 22+
pnpm
VS Code
Blender
```

---

## 1. Create the Vite React project

```bash
pnpm create vite campus-navmesh-lab --template react-ts
cd campus-navmesh-lab
pnpm install
```

Run once:

```bash
pnpm dev
```

Open the local URL and confirm the Vite starter works.

---

## 2. Install app dependencies

```bash
pnpm add three @react-three/fiber @react-three/drei
pnpm add zustand zod dexie
pnpm add @astryxdesign/core @astryxdesign/theme-neutral @astryxdesign/cli
pnpm add @stylexjs/stylex
```

Astryx’s getting-started docs say to install `@astryxdesign/core`, a theme such as `@astryxdesign/theme-neutral`, and the CLI, then run `npx astryx init`. ([Astryx][2])

Now install dev dependencies:

```bash
pnpm add -D @stylexjs/unplugin
pnpm add -D vitest @vitest/ui
pnpm add -D eslint-plugin-react-hooks
```

Vitest is a good fit because it is Vite-native and reuses the Vite config/plugin pipeline. ([vitest.dev][3])

---

## 3. Initialize Astryx

Run:

```bash
npx astryx init
```

Then add an Astryx helper script to `package.json`:

```json
{
  "scripts": {
    "astryx": "node node_modules/@astryxdesign/cli/bin/astryx.mjs"
  }
}
```

Astryx’s CLI can list components, docs, tokens, and templates, which will be useful while building your app shell. ([Astryx][4])

Test it:

```bash
pnpm astryx component Button
pnpm astryx docs tokens
pnpm astryx template --list
```

---

## 4. Configure StyleX with Vite

Edit `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';

export default defineConfig({
  plugins: [
    stylex.vite({
      useCSSLayers: true,
    }),
    react(),
  ],
});
```

Keep the StyleX plugin **before** the React plugin. StyleX’s Vite + React docs explicitly recommend that order to preserve Fast Refresh. ([stylexjs.com][1])

---

## 5. Add global CSS

Create or edit `src/index.css`:

```css
@import '@astryxdesign/core/reset.css';
@import '@astryxdesign/core/astryx.css';
@import '@astryxdesign/theme-neutral/theme.css';

html,
body,
#root {
  width: 100%;
  height: 100%;
  margin: 0;
}

body {
  overflow: hidden;
}
```

Astryx docs say the global CSS should import the reset stylesheet, Astryx CSS, and a theme CSS file. ([Astryx][2])

Make sure `src/main.tsx` imports it:

```ts
import './index.css';
```

---

## 6. Clean the starter app

Replace `src/App.tsx` with a simple shell:

```tsx
import { Button } from '@astryxdesign/core/Button';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import * as stylex from '@stylexjs/stylex';

const styles = stylex.create({
  app: {
    width: '100vw',
    height: '100vh',
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    backgroundColor: 'var(--ax-color-bg)',
  },
  sidebar: {
    borderRight: '1px solid var(--ax-color-border)',
    padding: 16,
    overflow: 'auto',
  },
  viewport: {
    position: 'relative',
    minWidth: 0,
    minHeight: 0,
  },
});

export default function App() {
  return (
    <div {...stylex.props(styles.app)}>
      <aside {...stylex.props(styles.sidebar)}>
        <VStack gap={3}>
          <h1>Campus NavMesh Lab</h1>
          <Button label="Build NavMesh" onClick={() => console.log('build')} />
          <Button label="Set Point A" variant="secondary" onClick={() => console.log('A')} />
          <Button label="Set Point B" variant="secondary" onClick={() => console.log('B')} />
        </VStack>
      </aside>

      <main {...stylex.props(styles.viewport)}>
        3D viewport goes here
      </main>
    </div>
  );
}
```

Run:

```bash
pnpm dev
```

If Astryx component imports fail, inspect the exact component path with:

```bash
pnpm astryx component Button
pnpm astryx component Layout
```

Astryx imports components from category subpath entrypoints like `@astryxdesign/core/Button`. ([Astryx][2])

---

## 7. Create project folders

```bash
mkdir -p src/scene
mkdir -p src/engine/import
mkdir -p src/engine/proxy
mkdir -p src/engine/nav
mkdir -p src/engine/pathfinding
mkdir -p src/state
mkdir -p src/types
mkdir -p src/assets/models
```

Target structure:

```txt
src/
  scene/
    CampusCanvas.tsx
    DebugGrid.tsx
    PathLine.tsx
    PointMarker.tsx

  engine/
    import/
      loadGltf.ts
      classifySceneObjects.ts

    proxy/
      buildBlockProxy.ts
      carveGround.ts
      extractExteriorFaces.ts

    nav/
      classifyWalkableFaces.ts
      buildAdjacency.ts
      floodSurfaces.ts
      snapPointToSurface.ts

    pathfinding/
      astar.ts
      pathMetrics.ts

  state/
    useNavmeshStore.ts

  types/
    navmesh.ts

  assets/
    models/
      campus-test.glb
```

---

## 8. Add a basic Three.js canvas

Create `src/scene/CampusCanvas.tsx`:

```tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';

export function CampusCanvas() {
  return (
    <Canvas camera={{ position: [12, 10, 12], fov: 50 }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} />

      <Grid args={[40, 40]} />

      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[4, 0.1, 4]} />
        <meshStandardMaterial />
      </mesh>

      <mesh position={[3, 1, 0]}>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial />
      </mesh>

      <OrbitControls makeDefault />
    </Canvas>
  );
}
```

Use it in `App.tsx`:

```tsx
import { CampusCanvas } from './scene/CampusCanvas';
```

Replace the viewport text with:

```tsx
<CampusCanvas />
```

React Three Fiber is a React renderer for Three.js; its docs recommend installing `three` and `@react-three/fiber`. ([r3f.docs.pmnd.rs][5])

---

## 9. Add core navmesh types

Create `src/types/navmesh.ts`:

```ts
import * as THREE from 'three';

export type ProxyFace = {
  id: string;
  vertices: THREE.Vector3[];
  normal: THREE.Vector3;
  centroid: THREE.Vector3;
  area: number;
  isExterior: boolean;
  isWalkable: boolean;
  neighbors: string[];
  componentId?: number;
};

export type ProxyMesh = {
  faces: ProxyFace[];
};

export type FloodedSurface = {
  id: number;
  faceIds: string[];
  area: number;
  bounds: THREE.Box3;
};

export type PathResult = {
  facePath: string[];
  points: THREE.Vector3[];
  distance: number;
};
```

---

## 10. Add walkability classification

Create `src/engine/nav/classifyWalkableFaces.ts`:

```ts
import * as THREE from 'three';
import type { ProxyFace } from '../../types/navmesh';

export type WalkabilityOptions = {
  maxSlopeDegrees: number;
  minArea: number;
};

export function classifyWalkableFaces(
  faces: ProxyFace[],
  options: WalkabilityOptions
): ProxyFace[] {
  const up = new THREE.Vector3(0, 1, 0);
  const maxSlopeRadians = THREE.MathUtils.degToRad(options.maxSlopeDegrees);

  return faces.map((face) => {
    const slopeAngle = face.normal.angleTo(up);

    return {
      ...face,
      isWalkable:
        face.isExterior &&
        face.area >= options.minArea &&
        slopeAngle <= maxSlopeRadians,
    };
  });
}
```

This is your first version of:

```txt
exterior surface + normal threshold + min area = walkable
```

---

## 11. Add flood-fill connected surfaces

Create `src/engine/nav/floodSurfaces.ts`:

```ts
import * as THREE from 'three';
import type { FloodedSurface, ProxyFace } from '../../types/navmesh';

export function floodSurfaces(faces: ProxyFace[]): FloodedSurface[] {
  const byId = new Map(faces.map((face) => [face.id, face]));
  const visited = new Set<string>();
  const surfaces: FloodedSurface[] = [];

  for (const face of faces) {
    if (!face.isWalkable || visited.has(face.id)) continue;

    const surfaceId = surfaces.length;
    const queue = [face.id];
    const faceIds: string[] = [];
    const bounds = new THREE.Box3();
    let area = 0;

    visited.add(face.id);

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const current = byId.get(currentId);
      if (!current) continue;

      current.componentId = surfaceId;
      faceIds.push(currentId);
      area += current.area;

      for (const vertex of current.vertices) {
        bounds.expandByPoint(vertex);
      }

      for (const neighborId of current.neighbors) {
        const neighbor = byId.get(neighborId);

        if (
          neighbor &&
          neighbor.isWalkable &&
          !visited.has(neighborId)
        ) {
          visited.add(neighborId);
          queue.push(neighborId);
        }
      }
    }

    surfaces.push({
      id: surfaceId,
      faceIds,
      area,
      bounds,
    });
  }

  return surfaces;
}
```

---

## 12. Add A* skeleton

Create `src/engine/pathfinding/astar.ts`:

```ts
import type { ProxyFace } from '../../types/navmesh';

function distance(a: ProxyFace, b: ProxyFace): number {
  return a.centroid.distanceTo(b.centroid);
}

function reconstructPath(
  cameFrom: Map<string, string>,
  currentId: string
): string[] {
  const path = [currentId];

  while (cameFrom.has(currentId)) {
    currentId = cameFrom.get(currentId)!;
    path.unshift(currentId);
  }

  return path;
}

export function findPathAStar(
  faces: ProxyFace[],
  startId: string,
  goalId: string
): string[] | null {
  const byId = new Map(faces.map((face) => [face.id, face]));

  const start = byId.get(startId);
  const goal = byId.get(goalId);

  if (!start || !goal) return null;
  if (!start.isWalkable || !goal.isWalkable) return null;
  if (start.componentId !== goal.componentId) return null;

  const openSet = new Set<string>([startId]);
  const cameFrom = new Map<string, string>();

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();

  gScore.set(startId, 0);
  fScore.set(startId, distance(start, goal));

  while (openSet.size > 0) {
    let currentId = [...openSet][0];

    for (const id of openSet) {
      if ((fScore.get(id) ?? Infinity) < (fScore.get(currentId) ?? Infinity)) {
        currentId = id;
      }
    }

    if (currentId === goalId) {
      return reconstructPath(cameFrom, currentId);
    }

    openSet.delete(currentId);

    const current = byId.get(currentId);
    if (!current) continue;

    for (const neighborId of current.neighbors) {
      const neighbor = byId.get(neighborId);
      if (!neighbor || !neighbor.isWalkable) continue;

      const tentativeG =
        (gScore.get(currentId) ?? Infinity) + distance(current, neighbor);

      if (tentativeG < (gScore.get(neighborId) ?? Infinity)) {
        cameFrom.set(neighborId, currentId);
        gScore.set(neighborId, tentativeG);
        fScore.set(neighborId, tentativeG + distance(neighbor, goal));
        openSet.add(neighborId);
      }
    }
  }

  return null;
}
```

This is intentionally simple. Optimize with a priority queue later.

---

## 13. Add tests

Create `src/engine/pathfinding/astar.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { ProxyFace } from '../../types/navmesh';
import { findPathAStar } from './astar';

function face(id: string, x: number, neighbors: string[]): ProxyFace {
  return {
    id,
    vertices: [],
    normal: new THREE.Vector3(0, 1, 0),
    centroid: new THREE.Vector3(x, 0, 0),
    area: 1,
    isExterior: true,
    isWalkable: true,
    neighbors,
    componentId: 0,
  };
}

describe('findPathAStar', () => {
  it('finds a simple path', () => {
    const faces = [
      face('a', 0, ['b']),
      face('b', 1, ['a', 'c']),
      face('c', 2, ['b']),
    ];

    const path = findPathAStar(faces, 'a', 'c');

    expect(path).toEqual(['a', 'b', 'c']);
  });

  it('returns null for disconnected components', () => {
    const a = face('a', 0, []);
    const b = face('b', 10, []);

    a.componentId = 0;
    b.componentId = 1;

    const path = findPathAStar([a, b], 'a', 'b');

    expect(path).toBeNull();
  });
});
```

Update `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "astryx": "node node_modules/@astryxdesign/cli/bin/astryx.mjs"
  }
}
```

Run:

```bash
pnpm test
```

---

## 14. Add Zustand state

Create `src/state/useNavmeshStore.ts`:

```ts
import { create } from 'zustand';
import type { FloodedSurface, ProxyFace } from '../types/navmesh';

type ToolMode = 'inspect' | 'set-start' | 'set-end';

type NavmeshState = {
  toolMode: ToolMode;
  maxSlopeDegrees: number;
  faces: ProxyFace[];
  surfaces: FloodedSurface[];
  startFaceId?: string;
  endFaceId?: string;
  pathFaceIds: string[];

  setToolMode: (mode: ToolMode) => void;
  setMaxSlopeDegrees: (value: number) => void;
  setFaces: (faces: ProxyFace[]) => void;
  setSurfaces: (surfaces: FloodedSurface[]) => void;
  setStartFaceId: (id: string) => void;
  setEndFaceId: (id: string) => void;
  setPathFaceIds: (ids: string[]) => void;
};

export const useNavmeshStore = create<NavmeshState>((set) => ({
  toolMode: 'inspect',
  maxSlopeDegrees: 20,
  faces: [],
  surfaces: [],
  pathFaceIds: [],

  setToolMode: (toolMode) => set({ toolMode }),
  setMaxSlopeDegrees: (maxSlopeDegrees) => set({ maxSlopeDegrees }),
  setFaces: (faces) => set({ faces }),
  setSurfaces: (surfaces) => set({ surfaces }),
  setStartFaceId: (startFaceId) => set({ startFaceId }),
  setEndFaceId: (endFaceId) => set({ endFaceId }),
  setPathFaceIds: (pathFaceIds) => set({ pathFaceIds }),
}));
```

---

## 15. First manual prototype goal

Before importing real GLB files, build a fake proxy mesh in code.

Create `src/engine/proxy/createTestProxyMesh.ts`:

```ts
import * as THREE from 'three';
import type { ProxyFace } from '../../types/navmesh';

export function createTestProxyMesh(): ProxyFace[] {
  const faces: ProxyFace[] = [];

  for (let i = 0; i < 10; i++) {
    faces.push({
      id: `ground-${i}`,
      vertices: [],
      normal: new THREE.Vector3(0, 1, 0),
      centroid: new THREE.Vector3(i, 0, 0),
      area: 1,
      isExterior: true,
      isWalkable: false,
      neighbors: [
        ...(i > 0 ? [`ground-${i - 1}`] : []),
        ...(i < 9 ? [`ground-${i + 1}`] : []),
      ],
    });
  }

  return faces;
}
```

Then wire a temporary `Build NavMesh` button to:

```ts
const rawFaces = createTestProxyMesh();
const walkable = classifyWalkableFaces(rawFaces, {
  maxSlopeDegrees: 20,
  minArea: 0.01,
});
const surfaces = floodSurfaces(walkable);
```

After this works, replace fake proxy data with real extracted GLB geometry.

---

## 16. Add model import later

Once the fake proxy works, add GLB loading.

You’ll eventually use Three.js `GLTFLoader`, which is designed for loading glTF/GLB assets. ([r3f.docs.pmnd.rs][5])

Your Blender object naming convention should be:

```txt
VISUAL_Building_A
VISUAL_Building_B

NAV_Ground_Main
NAV_Sidewalk_Main
NAV_Obstacle_Building_A
NAV_Obstacle_Building_B

MARKER_Gate_Main
MARKER_Building_E_Entrance
```

Do not import your real UIT model first. Start with a tiny test scene:

```txt
1 ground plane
3 building blocks
1 ramp
2 markers
```

---

## 17. Suggested first Git commits

Use small commits:

```bash
git init
git add .
git commit -m "init vite react app"
```

Then:

```bash
git add .
git commit -m "setup astryx stylex app shell"
```

Then:

```bash
git add .
git commit -m "add threejs campus viewport"
```

Then:

```bash
git add .
git commit -m "add navmesh core types and astar test"
```

Then:

```bash
git add .
git commit -m "add walkable surface classification and flood fill"
```

---

## 18. Local success checklist

Your first local milestone is complete when:

```txt
pnpm dev works
Astryx buttons render
StyleX styles apply
Three.js canvas renders
Fake proxy faces can be classified as walkable
Flood-fill returns one connected surface
A* finds a path between face A and face B
Vitest passes
```

Then your next milestone is:

```txt
Load simple campus-test.glb
Extract NAV_* objects
Generate proxy faces
Visualize walkable faces
Click A and B in the scene
Find path
Draw path line
```

## Best build order

Do it in this exact order:

```txt
1. Vite + React + TypeScript
2. Astryx + StyleX app shell
3. Three.js canvas
4. Fake proxy mesh
5. Walkability classification
6. Flood-fill
7. A*
8. Debug visualization
9. GLB import
10. Real low-poly campus model
```

This avoids the trap of spending a week in Blender before the engine works.

[1]: https://stylexjs.com/docs/learn/installation/vite/vite-react "Vite + React | StyleX"
[2]: https://astryx.atmeta.com/docs/getting-started "Getting Started · Astryx"
[3]: https://vitest.dev/ "Vitest | Next Generation testing framework"
[4]: https://astryx.atmeta.com/docs/cli "CLI · Astryx"
[5]: https://r3f.docs.pmnd.rs/getting-started/installation "Installation - React Three Fiber"
