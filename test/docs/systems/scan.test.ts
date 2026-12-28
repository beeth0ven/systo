import { describe, it } from "vitest";
import { scan } from "../../../src/index.js";
import { CounterEvent, CounterState } from "../../test-kit/index.js";
import { setupScenario } from "../../test-utils/index.js";

describe('system: scan', () => {
  const system = scan<CounterState, CounterEvent>({
    initialState: 0,
    reduce: (state, event) => {
      switch (event) {
        case 'inc': return state + 1;
        case 'dec': return state - 1;
      }
    },
  });

  const {
    runScenario,
    observe,
    observe2,
    next,
    next2,
    dispatch,
    dispatch2,
    dispose,
    dispose2,
  } = setupScenario(system);

  it('should emit initial state, reduce dispatched events, and ignore events after disposal (main story)', async () => {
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
        // Ignored after disposal
      ],
    });
  });

  it('should reduce a batch of events atomically into a single state emission (advanced story)', async () => {
    await runScenario({
      10: [
        observe(),
        next(0),
      ],
      20: [
        dispatch(['inc', 'inc', 'dec']),
        next(1),
      ],
      30: [
        dispatch(['inc', 'inc']),
        next(3),
      ],
      40: [
        dispose(),
      ],
    });
  });

  it('should isolate state per observer as a cold system (multi-connection story)', async () => {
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
        observe2(),
        next2(0),
      ],
      40: [
        dispatch2(['inc', 'inc']),
        next2(2),
      ],
      50: [
        dispatch('inc'),
        next(2),
      ],
      60: [
        dispose(),
        dispose2(),
      ],
    });
  });
});
