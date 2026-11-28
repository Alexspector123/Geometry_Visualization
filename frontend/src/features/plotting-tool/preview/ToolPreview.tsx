import { CirclePreview } from './entities/CirclePreview';
import { HoverRing } from './entities/HoverRing';
import { LinePreview } from './entities/LinePreview';
import { PointPreview } from './entities/PointPreview';
import { VectorPreview } from './entities/VectorPreview';

export const ToolPreview = () => (
  <group>
    <PointPreview />
    <LinePreview />
    <VectorPreview />
    <CirclePreview />
    <HoverRing />
  </group>
);
