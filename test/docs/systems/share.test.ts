import { describe, it } from "vitest";
import { setupCounterScenario } from "../../test-kit/index.js";
import { on, pipe, share } from "../../../src/index.js";

describe('system: share', () => {
  it('should multicast state updates and replay the latest state to late observers (main story)', async () => {
    const {
      runScenario,
      observe,
      observe2,
      next,
      next2,
      dispatch,
      dispose,
      dispose2,
    } = setupCounterScenario((base) => pipe(base, share()));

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
        // Late observer immediately receives the latest shared state (1), not initial state (0)
        next2(1),
      ],
      40: [
        dispatch('inc'),
        next(2),
        next2(2),
      ],
      50: [
        dispose(),
        dispose2(),
      ],
    });
  });

  it('should route dispatches from any active store to the shared upstream and notify all observers (dispatch routing story)', async () => {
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
    } = setupCounterScenario((base) => pipe(base, share()));

    await runScenario({
      10: [
        observe(),
        next(0),
        observe2(),
        next2(0),
      ],
      20: [
        dispatch('inc'),
        next(1),
        next2(1),
      ],
      30: [
        dispatch2(['inc', 'inc']),
        next(3),
        next2(3),
      ],
      40: [
        dispatch('dec'),
        next(2),
        next2(2),
      ],
      50: [
        dispose(),
        dispose2(),
      ],
    });
  });

  it('should ref-count the upstream connection and restart cleanly after all observers dispose (ref-counted lifecycle story)', async () => {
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
      log,
    } = setupCounterScenario((base, log) => pipe(
      base,
      on({
        init: () => log('upstream:init'),
        dispose: () => log('upstream:dispose'),
      }),
      share(),
    ));

    await runScenario({
      10: [
        observe(),
        log('upstream:init'),
        next(0),
      ],
      20: [
        dispatch('inc'),
        next(1),
        observe2(),
        // Upstream stays shared (no second upstream:init)
        next2(1),
      ],
      30: [
        dispose(),
        // Upstream stays alive while observer 2 is still active
        dispatch2('inc'),
        next2(2),
      ],
      40: [
        dispose2(),
        log('upstream:dispose'),
      ],
      50: [
        observe(),
        log('upstream:init'),
        // Clean restart from initial state (0)
        next(0),
      ],
      60: [
        dispose(),
        log('upstream:dispose'),
      ],
    });
  });
});
