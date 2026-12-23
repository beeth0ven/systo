import { describe, it } from "vitest";
import { pipe, react } from "../../../src/index.js";
import { CounterState, CounterEvent, createCounterSystem } from "../../test-kit/index.js";
import { setupScenario } from "../../test-utils/index.js";

describe('test-utils: setupScenario', () => {
  it('should test system lifecycle, single and batch event dispatches, and disposal (70% main story)', async () => {
    const system = createCounterSystem();

    // Automatically infers <CounterState, CounterEvent> from `system`
    const { runScenario, observe, next, dispatch, dispose } = setupScenario(system);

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
        dispatch(['inc', 'inc', 'dec']),
        next(2),
      ],
      40: [
        dispose(),
      ],
      50: [
        dispatch('inc'),
        // Ignore after dispose
      ],
    });
  });
  it('should support factory mode with log and getStore for lifecycle tracing and synchronous self-disposal (20% advanced story)', async () => {
    const { runScenario, observe, next, dispatch, log } = setupScenario<CounterState, CounterEvent>((log, getStore) => pipe(
      createCounterSystem(),
      react({
        request: (count) => count,
        effect: (count) => {
          log(`effect:start:${count}`);
          if (count === 1) {
            getStore()?.dispose();
          }
          return () => log(`effect:teardown:${count}`);
        }
      }),
    ));

    await runScenario({
      10: [
        observe(),
        log('effect:start:0'),
        next(0),
      ],
      20: [
        dispatch('inc'),
        log('effect:teardown:0'),
        log('effect:start:1'),
        log('effect:teardown:1'),
      ],
      30: [
        dispatch('inc'),
      ],
    });
  });
  it('should support multiple downstream observers with observe2, dispatch2, dispose2, and next2 (multi-connection story)', async () => {
    const system = createCounterSystem();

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
        dispatch2(['inc', 'inc']),
        next2(2),
      ],
      30: [
        dispose(),
        dispatch('inc'),
        dispatch2('inc'),
        next2(3),
      ],
      40: [
        dispose2(),
      ],
    });
  });
});
