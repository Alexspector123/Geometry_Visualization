import { useGeoStore } from '@/stores';
import { Grid, Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { IGridStatus, IViewportData } from '../Grid';

const roundNum = (num: number) => Math.round(num * 1000000) / 1000000;

export const Grid2D = (props: {
  viewportRef: React.RefObject<IViewportData>;
  gridStatus: IGridStatus;
}) => {
  const { viewportRef, gridStatus } = props;
  const { camera, size } = useThree();

  const setGridStep = useGeoStore((state) => state.setGridStep);

  const [gridConfig, setGridConfig] = useState({
    minX: -10,
    maxX: 10,
    minY: -10,
    maxY: 10,
    primaryStep: 1,
    secondaryStep: 1,
  });

  const lastUpdateRef = useRef(0);

  useFrame(({ clock }) => {
    if (viewportRef.current.command) {
      const { type, value } = viewportRef.current.command;
      if (type === 'ZOOM') {
        camera.zoom = value;
      } else if (type === 'HOME') {
        camera.position.set(0, 0, 5);
        camera.zoom = 40;
      }
      camera.updateProjectionMatrix();
      delete viewportRef.current.command;
    }

    if (clock.elapsedTime - lastUpdateRef.current < 0.05) return; // Checking grid to avoid heavy CPU load
    lastUpdateRef.current = clock.elapsedTime;

    const zoom = camera.zoom;
    const viewWidth = size.width / zoom;
    const viewHeight = size.height / zoom;
    const cX = camera.position.x;
    const cY = camera.position.y;

    // Calculate Step for Grid (NICE SCALE ALGORITHM)
    const targetPixelSpacing = 150;
    const targetWorldSpacing = targetPixelSpacing / zoom;
    const power = Math.pow(10, Math.floor(Math.log10(targetWorldSpacing)));
    const normalized = targetWorldSpacing / power;
    let step = power;

    if (normalized > 5) step = 10 * power;
    else if (normalized > 2) step = 5 * power;
    else if (normalized > 1) step = 2 * power;
    else step = power;

    // Viewport Ref update (CRUCIAL FOR QUADTREE MATCHING)
    const buffer = step * 0.5;
    const minX = cX - viewWidth / 2 - buffer;
    const maxX = cX + viewWidth / 2 + buffer;
    const minY = cY - viewHeight / 2 - buffer;
    const maxY = cY + viewHeight / 2 + buffer;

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
    };

    // Update State for Grid rendering
    setGridConfig({
      minX,
      maxX,
      minY,
      maxY,
      primaryStep: step,
      secondaryStep: step / 5,
    });

    const currentStoreStep = useGeoStore.getState().gridStep;
    if (step / 5 !== currentStoreStep) {
      setGridStep(step / 5);
    }
  });

  const axisNumbers = useMemo(() => {
    const items = [];
    const { minX, maxX, minY, maxY, primaryStep } = gridConfig;
    const startX = Math.floor(minX / primaryStep) * primaryStep;
    const startY = Math.floor(minY / primaryStep) * primaryStep;

    for (let x = startX; x <= maxX; x += primaryStep) {
      if (Math.abs(x) < primaryStep / 100) continue;
      items.push(
        <Text
          key={`x-${x}`}
          position={[x, -15 / camera.zoom, 0]}
          color='black'
          fontSize={12 / camera.zoom}
          anchorY='top'
        >
          {roundNum(x)}
        </Text>,
      );
    }
    for (let y = startY; y <= maxY; y += primaryStep) {
      if (Math.abs(y) < primaryStep / 100) continue;
      items.push(
        <Text
          key={`y-${y}`}
          position={[-15 / camera.zoom, y, 0]}
          color='black'
          fontSize={12 / camera.zoom}
          anchorX='right'
          anchorY='middle'
        >
          {roundNum(y)}
        </Text>,
      );
    }
    return items;
  }, [gridConfig, camera.zoom]);

  return (
    <group>
      {gridStatus.showGrid && (
        <Grid
          args={[100, 100]}
          position={[0, 0, -0.01]}
          sectionSize={gridConfig.primaryStep}
          sectionThickness={1.5}
          sectionColor='#9ca3af'
          cellSize={gridConfig.secondaryStep}
          cellThickness={1.3}
          cellColor='#e5e7eb'
          fadeDistance={(size.width / camera.zoom) * 1.5}
          rotation={[Math.PI / 2, 0, 0]}
          infiniteGrid
        />
      )}
      {gridStatus.showAxes && (
        <>
          <mesh position={[camera.position.x, 0, -0.005]}>
            <planeGeometry args={[gridConfig.maxX - gridConfig.minX, 2 / camera.zoom]} />
            <meshBasicMaterial color='black' transparent opacity={0.5} />
          </mesh>
          <mesh position={[0, camera.position.y, -0.005]}>
            <planeGeometry args={[2 / camera.zoom, gridConfig.maxY - gridConfig.minY]} />
            <meshBasicMaterial color='black' transparent opacity={0.5} />
          </mesh>
          {axisNumbers}
        </>
      )}
    </group>
  );
};
