import { AnchoredLineTool } from './AnchoredLineTool';

export class PerpendicularLineTool extends AnchoredLineTool {
  id = 'perpendicularLine';
  label = 'PerpendicularLine';
  protected readonly constructorName = 'Perpendicular';
}
