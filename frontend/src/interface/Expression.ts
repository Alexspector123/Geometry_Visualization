export interface Expression {
  id: string;
  name: string;
  text: string;
  color: string;
  visible: boolean;
  type: 'function' | 'parametric' | 'inequality';

  parents?: string[];
  children?: string[];
}
