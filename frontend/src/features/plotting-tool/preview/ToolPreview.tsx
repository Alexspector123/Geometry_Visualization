import { IViewportData } from '@/components/common/grid/Grid';
import { CirclePreview } from './entities/CirclePreview';
import { HoverRing } from './entities/HoverRing';
import { LinePreview } from './entities/LinePreview';
import { PointPreview } from './entities/PointPreview';
import { VectorPreview } from './entities/VectorPreview';

export const ToolPreview = ({ viewportRef }: { viewportRef?: React.RefObject<IViewportData> }) => (
  <group>
    <PointPreview viewportRef={viewportRef} />
    <LinePreview viewportRef={viewportRef} />
    <VectorPreview viewportRef={viewportRef} />
    <CirclePreview viewportRef={viewportRef} />
    <HoverRing viewportRef={viewportRef} />
  </group>
);
