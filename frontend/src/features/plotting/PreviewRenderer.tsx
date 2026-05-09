import { IViewportData } from '@/components/common';
import { useToolStore } from '@/stores';
import { PREVIEW_MAP } from '../plotting-tool/preview/PreviewComponent';

export const PreviewRenderer = ({
  viewportRef,
}: {
  viewportRef: React.RefObject<IViewportData>;
}) => {
  const { activeTool, previewDraw } = useToolStore();
  const PreviewComponent = PREVIEW_MAP[activeTool];

  if (!PreviewComponent || !previewDraw.currentPoint) return null;

  return (
    <PreviewComponent
      viewportRef={viewportRef}
      points={previewDraw.points}
      currentPoint={previewDraw.currentPoint}
    />
  );
};
