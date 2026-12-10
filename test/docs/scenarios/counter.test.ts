import { describe, it } from "vitest";
import { scan } from "../../../src/index.js";
import { setupScenario } from "../../test-utils/index.js";

describe('Scenario: Counter', () => {
  type State = number;
  type Event = 
    | 'increment'
    | 'decrement';

  const system = scan<State, Event>({
    initialState: 0,
    reduce: (state, event) => {
      switch (event) {
        case 'increment':
          return state + 1;
        case 'decrement':
          return state - 1;
      }
    },
  });

  const { runScenario, observe, next, dispatch, dispose } = setupScenario(system);

  it('should test event dispatches and state update', async () => {
    await runScenario({
      10: [
        observe(),
        next(0),
      ],
      20: [
        dispatch('increment'),
        next(1),
      ],
      30: [
        dispatch('increment'),
        next(2),
      ],
      40: [
        dispatch('decrement'),
        next(1),
      ],
      50: [
        dispose(),
      ],
      60: [
        dispatch('increment'),
        // Ignore after disposal
      ],
    });
  });
});
