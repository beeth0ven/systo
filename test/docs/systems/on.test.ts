import { describe, it } from "vitest";
import { setupCounterScenario } from "../../test-kit/index.js";
import { on, pipe } from "../../../src/index.js";

describe('system: on', () => {
  const {
    runScenario,
    observe,
    next,
    dispatch,
    dispose,
    log,
  } = setupCounterScenario(
    (base, log) => pipe(
      base,
      on({
        init: () => log('init'),
        next: (state) => log(`next: ${state}`),
        dispatch: (event) => log(`dispatch: ${event}`),
        dispose: () => log('dispose'),
      }),
    ),
  );

  it('should tap into init, next, dispatch, and dispose hooks without altering behavior (main story)', async () => {
    await runScenario({
      10: [
        observe(),
        log('init'),
        log('next: 0'),
        next(0),
      ],
      20: [
        dispatch('inc'),
        log('dispatch: inc'),
        log('next: 1'),
        next(1),
      ],
      30: [
        dispatch('dec'),
        log('dispatch: dec'),
        log('next: 0'),
        next(0),
      ],
      40: [
        dispose(),
        log('dispose'),
      ],
    });
  });
  
  it('should preserve hook ordering across single/batch dispatches and stay silent after disposal (advanced story)', async () => {
    await runScenario({
      10: [
        observe(),
        log('init'),
        log('next: 0'),
        next(0),
      ],
      20: [
        dispatch('inc'),
        log('dispatch: inc'),
        log('next: 1'),
        next(1),
      ],
      30: [
        dispatch(['inc', 'inc', 'dec']),
        log('dispatch: inc,inc,dec'),
        log('next: 2'),
        next(2),
      ],
      40: [
        dispose(),
        log('dispose'),
      ],
      50: [
        dispatch('inc'),
        // No dispatch/next hooks or state emissions after disposal
      ],
    });
  });
});
