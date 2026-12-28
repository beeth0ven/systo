import { describe, it } from "vitest";
import { pipe, view } from "../../../src/index.js";
import { CounterEvent, CounterState, createCounterSystem } from "../../test-kit/index.js";
import { setupScenario } from "../../test-utils/index.js";

describe('system: view', () => {
  type LocalState = { isLocked: boolean };
  type LocalEvent = 'lock' | 'unlock';
  type State = { count: CounterState; isLocked: boolean };
  type Event = CounterEvent | LocalEvent;

  const system = pipe(
    createCounterSystem(),
    view<CounterState, CounterEvent, LocalState, LocalEvent, State, Event>({
      initialLocalState: { isLocked: false },
      combineState: (count, { isLocked }) => ({ count, isLocked }),
      mapEvent: (event, localState) => {
        switch (event) {
          case 'inc':
          case 'dec':
            return { source: localState.isLocked ? undefined : event };
          case 'lock':
          case 'unlock':
            return { local: event };
        }
      },
      reduceLocal: (_localState, localEvent) => {
        switch (localEvent) {
          case 'lock': return { isLocked: true };
          case 'unlock': return { isLocked: false };
        }
      },
    }),
  );

  const {
    runScenario,
    observe,
    next,
    dispatch,
    dispose,
  } = setupScenario(system);

  it('should extend source state with a local slice and route local vs source events (main story)', async () => {
    await runScenario({
      10: [
        observe(),
        next({ count: 0, isLocked: false }),
      ],
      20: [
        dispatch('inc'),
        next({ count: 1, isLocked: false }),
      ],
      30: [
        dispatch('lock'),
        next({ count: 1, isLocked: true }),
      ],
      40: [
        dispatch('inc'),
        // Blocked by local state: neither source nor local changes
      ],
      50: [
        dispatch('unlock'),
        next({ count: 1, isLocked: false }),
      ],
      60: [
        dispatch('dec'),
        next({ count: 0, isLocked: false }),
      ],
      70: [
        dispose(),
      ],
    });
  });

  it('should update local state sequentially and emit once when forwarding a batch dispatch (advanced story)', async () => {
    await runScenario({
      10: [
        observe(),
        next({ count: 0, isLocked: false }),
      ],
      20: [
        dispatch(['inc', 'lock', 'inc']),
        // 1st 'inc' forwards, 'lock' updates local state immediately, 2nd 'inc' sees isLocked: true and is ignored
        next({ count: 1, isLocked: true }),
      ],
      30: [
        dispatch(['unlock', 'inc', 'inc']),
        // 'unlock' clears the lock immediately, so both subsequent 'inc' events forward in one batch
        next({ count: 3, isLocked: false }),
      ],
      40: [
        dispose(),
      ],
    });
  });
});
