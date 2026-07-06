export type EnvironmentalScenario = 
  | 'normal'
  | 'heavy_rain'
  | 'high_tds'
  | 'pipe_corrosion'
  | 'tank_cleaning'
  | 'temp_spike';

interface ScenarioModifiers {
  phOffset: number;
  tdsOffset: number;
  tempOffset: number;
  turbOffset: number;
  description: string;
}

export const eventEngine = {
  /**
   * Retrieves active scenario modifiers.
   */
  getModifiers(scenario: EnvironmentalScenario): ScenarioModifiers {
    switch (scenario) {
      case 'heavy_rain':
        return {
          phOffset: -0.3,
          tdsOffset: 50.0,
          tempOffset: -4.5,
          turbOffset: 4.8,
          description: 'Heavy precipitation: causing rainwater runoff and turbidity spikes.'
        };
      case 'high_tds':
        return {
          phOffset: 0.2,
          tdsOffset: 420.0,
          tempOffset: 1.0,
          turbOffset: 0.8,
          description: 'High Dissolved Solids: mineral run-off or groundwater seepage.'
        };
      case 'pipe_corrosion':
        return {
          phOffset: -1.4,
          tdsOffset: 250.0,
          tempOffset: 0.5,
          turbOffset: 1.5,
          description: 'Pipe corrosion: leaching metals, inducing acidic pH shift.'
        };
      case 'tank_cleaning':
        return {
          phOffset: 1.2,
          tdsOffset: 80.0,
          tempOffset: 0.0,
          turbOffset: 2.2,
          description: 'Storage tank cleaning: chlorine/alkaline agent traces detected.'
        };
      case 'temp_spike':
        return {
          phOffset: 0.0,
          tdsOffset: 10.0,
          tempOffset: 9.8,
          turbOffset: 0.1,
          description: 'Thermal warning: solar exposure or hot discharge pipe proximity.'
        };
      case 'normal':
      default:
        return {
          phOffset: 0.0,
          tdsOffset: 0.0,
          tempOffset: 0.0,
          turbOffset: 0.0,
          description: 'Normal Operations: all parameters within standard bounds.'
        };
    }
  },

  /**
   * Automatically cycles through scenarios based on the current timestamp.
   * Cycles scenario every 45 seconds for a dynamic, hands-off dashboard demo.
   */
  getCurrentScenario(): EnvironmentalScenario {
    const elapsedSeconds = Math.floor(Date.now() / 1000);
    const cycle = Math.floor((elapsedSeconds % 270) / 45); // 6 scenarios * 45s = 270s cycle
    
    const scenarios: EnvironmentalScenario[] = [
      'normal',
      'heavy_rain',
      'normal',
      'pipe_corrosion',
      'high_tds',
      'tank_cleaning'
    ];
    
    return scenarios[cycle] || 'normal';
  }
};
export default eventEngine;
