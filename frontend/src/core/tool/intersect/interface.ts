export interface IRoot {
  x: number;
  y: number;
}

// A candidate crossing found on a curve's own chord, plus the chord length
// Ued as the Newton radius bound when refining the seed onto the true implicit curve
export interface ISeed extends IRoot {
  radius: number;
}
