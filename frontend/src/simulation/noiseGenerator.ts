/**
 * Noise Generator Module
 * Responsible for generating mathematical drift and random signal noise.
 */
export const noiseGenerator = {
  /**
   * Calculates continuous sine-drift.
   */
  generateDrift(baseValue: number, cycleMs: number, amplitude: number): number {
    const time = Date.now();
    const angle = (time % cycleMs) / cycleMs * 2 * Math.PI;
    return baseValue + Math.sin(angle) * amplitude;
  },

  /**
   * Adds normal random noise to a target value.
   */
  addNoise(value: number, noiseRange: number): number {
    const randomFactor = (Math.random() - 0.5) * 2; // -1 to 1
    return value + randomFactor * noiseRange;
  }
};
