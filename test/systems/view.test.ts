import { describe, it } from 'vitest';
import { pipe, view } from '../../src/index.js';
import {
  LocalTapeEvent,
  LocalTapeState,
  reduceTape,
  setupSlicedTapeTest,
  SourceTapeEvent,
  SourceTapeState,
} from '../test-kit/index.js';

describe('View', () => {
  describe('Basic & Array Dispatching', () => {
    const { runSystemTest, observe, next, dispatch, dispose, source } = setupSlicedTapeTest(
      (mockSource) =>
        pipe(
          mockSource,
          view<SourceTapeState, SourceTapeEvent, LocalTapeState, LocalTapeEvent>({
            initialLocalState: { local: 'x' },
            mapEvent: (event) => {
              switch (event) {
                case 'a':
                case 'b':
                case 'c':
                case 'd':
                case 'e':
                case 'f':
                  return { source: event };
                case 'x':
                case 'y':
                case 'z':
                  return { local: event };
              }
            },
            reduceLocal: (localState, localEvent) => ({
              local: reduceTape(localState.local, localEvent),
            }),
          }),
        ),
    );

    it('should handle single and batch dispatches correctly', async () => {
      await runSystemTest({
        10: [
          observe(),
          source.observe({ emit: { source: 'a' } }),
          next({ source: 'a', local: 'x' }),
        ],
        20: [
          dispatch('y'),
          next({ source: 'a', local: 'x|y' }),
        ],
        30: [
          dispatch('b'),
          source.dispatch(['b'], { emit: { source: 'a|b' } }),
          next({ source: 'a|b', local: 'x|y' }),
        ],
        40: [
          dispatch(['c', 'd', 'z']),
          source.dispatch(['c', 'd'], { emit: { source: 'a|b|c|d' } }),
          next({ source: 'a|b|c|d', local: 'x|y|z' }),
        ],
        50: [
          dispose(),
          source.dispose(),
        ],
        60: [
          dispatch('y'),
          // Ignore after disposal
        ],
        70: [
          source.next({ source: 'a|b|c|d|e' }),
          // Ignore after disposal
        ],
      });
    });
  });
});