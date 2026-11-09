import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { LABEL_SIZE } from './Grid3D.utils';

export type LabelRef = {
  groupRef: React.RefObject<THREE.Group | null>;
  textRef: React.RefObject<any>;
};

interface ILabelPoolProps {
  refs: LabelRef[];
  color: string;
  rotation: [number, number, number];
}

export function LabelPool(props: ILabelPoolProps) {
  const { refs, color, rotation } = props;
  return (
    <>
      {refs.map((r, i) => (
        <group key={i} ref={r.groupRef} visible={false}>
          <Text
            ref={r.textRef}
            fontSize={LABEL_SIZE}
            color={color}
            rotation={rotation}
            anchorX='center'
            anchorY='middle'
            renderOrder={1}
            children={undefined}
          />
        </group>
      ))}
    </>
  );
}
