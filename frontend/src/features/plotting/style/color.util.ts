import { IGeometryPalette } from '@/interface';
import type { IGeoElement } from '@/interface/GeoElement';

export function elementColor(element: IGeoElement, palette: IGeometryPalette): string {
  if (element.colorRole && !element.colorPinned) return palette[element.colorRole];
  return element.color || palette.construction;
}
