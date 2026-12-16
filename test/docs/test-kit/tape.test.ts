import { describe, it } from 'vitest';
import { on, pipe, view } from '../../../src/index.js';
import {
  LocalTapeEvent,
  LocalTapeState,
  SourceTapeEvent,
  SourceTapeState,
  reduceTape,
  setupSlicedTapeTest,
  setupTapeScenario,
  setupTapeTest,
} from '../../test-kit/index.js';

describe('test-kit: Tape', () => {
  it('should record event order and batching with setupTapeScenario', async () => {
    const { runScenario, observe, next, dispatch, dispose } = setupTapeScenario();

    await runScenario({
      10: [
        observe(),
        next('a'),
      ],
      20: [
        dispatch('b'),
        next('a|b'),
      ],
      30: [
        dispatch(['c', 'd']),
        next('a|b|c|d'),
      ],
      40: [
        dispose(),
      ],
    });
  });

  it('should extend the base tape system with pipe and log', async () => {
    const { runScenario, observe, next, dispatch, dispose, log } = setupTapeScenario(
      (base, log) => pipe(
        base,
        on({
          init: () => log('init'),
          dispose: () => log('dispose'),
        }),
      ),
    );

    await runScenario({
      10: [
        observe(),
        log('init'),
        next('a'),
      ],
      20: [
        dispatch('b'),
        next('a|b'),
      ],
      30: [
        dispose(),
        log('dispose'),
      ],
    });
  });
  
  it('should test an operator in isolation with setupTapeTest', async () => {
    const { runSystemTest, observe, next, dispatch, dispose, log, source } = setupTapeTest(
      (mockSource, log) => pipe(
        mockSource,
        on({
          dispatch: (event) => log(`dispatch: ${event}`),
        }),
      ),
    );

    await runSystemTest({
      10: [
        observe(),
        source.observe({ emit: 'a' }),
        next('a'),
      ],
      20: [
        dispatch('b'),
        log('dispatch: b'),
        source.dispatch('b', { emit: 'a|b' }),
        next('a|b'),
      ],
      30: [
        dispose(),
        source.dispose(),
      ],
    });
  });

  it('should support deferred systemFactory with setupTapeTest', async () => {
    const { runSystemTest, observe, next, dispatch, dispose, source } = setupTapeTest();

    await runSystemTest(
      (mockSource) => pipe(mockSource, on({})),
      {
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          next('a'),
        ],
        20: [
          dispatch('b'),
          source.dispatch('b', { emit: 'a|b' }),
          next('a|b'),
        ],
        30: [
          dispose(),
          source.dispose(),
        ],
      },
    );
  });

  it('should test state-slicing operators with setupSlicedTapeTest', async () => {
    const { runSystemTest, observe, next, dispatch, dispose, source } = setupSlicedTapeTest(
      (mockSource) => pipe(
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
        dispatch(['b', 'c', 'z']),
        source.dispatch(['b', 'c'], { emit: { source: 'a|b|c' }}),
        next({ source: 'a|b|c', local: 'x|y|z' }),
      ],
      40: [
        dispose(),
        source.dispose(),
      ],
    });
  });
});
