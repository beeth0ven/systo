import { describe, it } from "vitest";
import { scan } from "../../../src/index.js";
import { setupScenario } from "../../test-utils/index.js";

describe('Scenario: Counter', () => {
  type State = number;
  type Event = 
    | 'inc'
    | 'dec';

  const system = scan<State, Event>({
    initialState: 0,
    reduce: (state, event) => {
      switch (event) {
        case 'inc':
          return state + 1;
        case 'dec':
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
        dispatch('inc'),
        next(1),
      ],
      30: [
        dispatch('inc'),
        next(2),
      ],
      40: [
        dispatch('dec'),
        next(1),
      ],
      50: [
        dispose(),
      ],
      60: [
        dispatch('inc'),
        // Ignore after disposal
      ],
    });
  });
});
