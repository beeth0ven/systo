import { describe, it } from "vitest";
import { setupCounterScenario } from "../../test-kit/index.js";
import { pipe, react } from "../../../src/index.js";

describe('system: react', () => {
  it('should start, replace, and tear down side effects declaratively as request changes (main story)', async () => {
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
        react({
          request: (count) => count > 0 ? count : undefined,
          effect: (count) => {
            log(`effect:start:${count}`);
            return () => log(`effect:teardown:${count}`);
          },
        }),
      ),
    );
    
    await runScenario({
      10: [
        observe(),
        next(0),
      ],
      20: [
        dispatch('inc'),
        log('effect:start:1'),
        next(1),
      ],
      30: [
        dispatch('inc'),
        log('effect:teardown:1'),
        log('effect:start:2'),
        next(2),
      ],
      40: [
        dispatch(['dec', 'dec']),
        log('effect:teardown:2'),
        next(0),
      ],
      50: [
        dispatch('dec'),
        next(-1),
      ],
      60: [
        dispose(),
      ],
    });
  });

  it('should support async feedback dispatch, cancel superseded effects, and tear down on disposal (advanced story)', async () => {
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
        react({
          request: (count) => count > 0 ? count : undefined,
          effect: (count, dispatch) => {
            log(`effect:start:${count}`);
            const timerId = setTimeout(() => {
              log(`effect:fire:${count}`);
              dispatch('dec');
            }, 20);
            return () => {
              log(`effect:teardown:${count}`);
              clearTimeout(timerId);
            };
          },
        }),
      ),
    );

    await runScenario({
      10: [
        observe(),
        next(0),
      ],
      20: [
        dispatch('inc'),
        log('effect:start:1'),
        next(1),
      ],
      40: [
        log('effect:fire:1'),
        log('effect:teardown:1'),
        next(0),
      ],
      50: [
        dispatch('inc'),
        log('effect:start:1'),
        next(1),
      ],
      60: [
        dispatch('inc'),
        log('effect:teardown:1'),
        log('effect:start:2'),
        next(2),
      ],
      80: [
        log('effect:fire:2'),
        log('effect:teardown:2'),
        log('effect:start:1'),
        next(1),
      ],
      90: [
        dispose(),
        log('effect:teardown:1'),
      ],
    });
  });
});
