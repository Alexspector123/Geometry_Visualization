import { AnchoredLineTool } from './AnchoredLineTool';

export class ParallelLineTool extends AnchoredLineTool {
  id = 'parallelLine';
  label = 'ParallelLine';
  protected readonly constructorName = 'Parallel';
}
