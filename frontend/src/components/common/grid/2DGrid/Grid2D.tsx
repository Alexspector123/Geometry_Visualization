import { useCanvasStore } from '@/stores';
import { Grid } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { IGridStatus, IViewportData } from '../Grid';
import { LabelPool } from '../LabelPool';
import { useScenePalette } from '../scene-palette';
import { makeLabelRef, MAX_LABELS, updateAxisNumbers } from './axisNumber';

export const Grid2D = (props: {
  viewportRef: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
}) => {
  const { viewportRef, gridStatus } = props;
  const { camera, size } = useThree();
  const palette = useScenePalette();

  const setGridStep = useCanvasStore((state) => state.setGridStep);

  const [gridConfig, setGridConfig] = useState({
    minX: -10,
    maxX: 10,
    minY: -10,
    maxY: 10,
    primaryStep: 1,
    secondaryStep: 1,
    edges: { left: -10, right: 10, bottom: -10, top: 10 },
  });

  const lastUpdateRef = useRef(0);
  const lastViewRef = useRef({ x: NaN, y: NaN, zoom: NaN, width: 0, height: 0 });

  const xLabelRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);
  const yLabelRefs = useMemo(() => Array.from({ length: MAX_LABELS }, makeLabelRef), []);

  useFrame(({ clock }) => {
    const command = viewportRef.current.command;
    if (command && (command.type === 'ZOOM' || command.type === 'HOME')) {
      if (command.type === 'ZOOM') {
        camera.zoom = command.value;
      } else {
        camera.position.set(0, 0, 5);
        camera.zoom = 40;
      }
      camera.updateProjectionMatrix();
      delete viewportRef.current.command;
      lastUpdateRef.current = -Infinity;
    }

    if (clock.elapsedTime - lastUpdateRef.current < 0.05) return; // Checking grid to avoid heavy CPU load
    lastUpdateRef.current = clock.elapsedTime;

    const lastView = lastViewRef.current;
    if (
      lastView.x === camera.position.x &&
      lastView.y === camera.position.y &&
      lastView.zoom === camera.zoom &&
      lastView.width === size.width &&
      lastView.height === size.height
    ) {
      return;
    }
    lastViewRef.current = {
      x: camera.position.x,
      y: camera.position.y,
      zoom: camera.zoom,
      width: size.width,
      height: size.height,
    };

    const zoom = camera.zoom;
    const viewWidth = size.width / zoom;
    const viewHeight = size.height / zoom;
    const cX = camera.position.x;
    const cY = camera.position.y;

    const currentEdges = {
      left: cX - viewWidth / 2,
      right: cX + viewWidth / 2,
      bottom: cY - viewHeight / 2,
      top: cY + viewHeight / 2,
    };

    // Calculate Step for Grid (NICE SCALE ALGORITHM)
    const targetWorldSpacing = 150 / zoom; // PixelSpacing per zoom
    const power = Math.pow(10, Math.floor(Math.log10(targetWorldSpacing)));
    const normalized = targetWorldSpacing / power;
    let step = power;

    if (normalized > 5) step = 10 * power;
    else if (normalized > 2) step = 5 * power;
    else if (normalized > 1) step = 2 * power;
    else step = power;

    // Viewport Ref update (CRUCIAL FOR QUADTREE MATCHING)
    const buffer = step * 0.5;
    const minX = currentEdges.left - buffer;
    const maxX = currentEdges.right + buffer;
    const minY = currentEdges.bottom - buffer;
    const maxY = currentEdges.top + buffer;

    viewportRef.current = {
      minX,
      maxX,
      minY,
      maxY,
      minZ: 0,
      width: maxX - minX,
      height: maxY - minY,
      zoom,
      initialSize: Math.max(maxX - minX, maxY - minY),
      step,
    };

    // Update State for Grid rendering
    setGridConfig({
      minX,
      maxX,
      minY,
      maxY,
      primaryStep: step,
      secondaryStep: step / 5,
      edges: currentEdges,
    });

    const currentStoreStep = useCanvasStore.getState().gridStep;
    if (step / 5 !== currentStoreStep) {
      setGridStep(step / 5);
    }

    updateAxisNumbers(
      xLabelRefs,
      yLabelRefs,
      { minX, maxX, minY, maxY, primaryStep: step },
      zoom,
      currentEdges,
    );
  });

  const lineScale = gridStatus.thickLines ? 2 : 1;

  return (
    <group>
      {gridStatus.showGrid && (
        <Grid
          args={[100, 100]}
          position={[0, 0, -0.01]}
          sectionSize={gridConfig.primaryStep}
          sectionThickness={1.5 * lineScale}
          sectionColor={palette.gridSection}
          cellSize={gridConfig.secondaryStep}
          cellThickness={1.3 * lineScale}
          cellColor={palette.gridCell}
          fadeDistance={(size.width / camera.zoom) * 1.5}
          rotation={[Math.PI / 2, 0, 0]}
          infiniteGrid
        />
      )}
      {gridStatus.showAxes && (
        <>
          <mesh position={[camera.position.x, 0, -0.005]}>
            <planeGeometry
              args={[gridConfig.maxX - gridConfig.minX, (2 / camera.zoom) * lineScale]}
            />
            <meshBasicMaterial color={palette.axis} transparent opacity={palette.axisOpacity} />
          </mesh>
          <mesh position={[0, camera.position.y, -0.005]}>
            <planeGeometry
              args={[(2 / camera.zoom) * lineScale, gridConfig.maxY - gridConfig.minY]}
            />
            <meshBasicMaterial color={palette.axis} transparent opacity={palette.axisOpacity} />
          </mesh>
          <LabelPool refs={xLabelRefs} color={palette.axisLabel} rotation={[0, 0, 0]} />
          <LabelPool refs={yLabelRefs} color={palette.axisLabel} rotation={[0, 0, 0]} />
        </>
      )}
    </group>
  );
};
