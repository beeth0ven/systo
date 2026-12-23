import { describe, it } from 'vitest';
import { pipe, react } from '../../src/index.js';
import { setupTapeTest, TapeEvent, TapeState } from '../test-kit/index.js';
import { SystemFactory } from '../test-utils/index.js';

describe('React', () => {
  const headToken = (state: TapeState): string | null | undefined => {
    if (state === '') return null;
    if (state === '-') return undefined;
    return state.split('|')[0];
  };

  describe('Effect Lifecycle & Execution', () => {
    const { runSystemTest, observe, next, dispose, log, source } = setupTapeTest(
      (mockSource, log) =>
        pipe(
          mockSource,
          react({
            request: headToken,
            effect: (token) => {
              log(`effect:start:${token}`);
              return () => log(`effect:teardown:${token}`);
            },
          }),
        ),
    );

    it('should trigger effect on request change and cancel on null or disposal', async () => {
      await runSystemTest({
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          log('effect:start:a'),
          next('a'),
        ],
        20: [
          source.next('a|1'),
          next('a|1'),
        ],
        30: [
          source.next('b'),
          log('effect:teardown:a'),
          log('effect:start:b'),
          next('b'),
        ],
        40: [
          source.next(''),
          log('effect:teardown:b'),
          next(''),
        ],
        50: [
          source.next('-'),
          next('-'),
        ],
        60: [
          source.next('c'),
          log('effect:start:c'),
          next('c'),
        ],
        70: [
          dispose(),
          log('effect:teardown:c'),
          source.dispose(),
        ],
        80: [
          source.next('d'),
          // Ignore after disposal
        ],
      });
    });

    it('should not run effect when initial state produces null or undefined request', async () => {
      await runSystemTest({
        10: [
          observe(),
          source.observe({ emit: '' }),
          next(''),
        ],
        20: [
          source.next('-'),
          next('-'),
        ],
        30: [
          source.next('a'),
          log('effect:start:a'),
          next('a'),
        ],
        40: [
          dispose(),
          log('effect:teardown:a'),
          source.dispose(),
        ],
      });
    });
  });

  describe('Teardown & Cleanup Variants', () => {
    const { runSystemTest, observe, next, dispose, log, source } = setupTapeTest();

    it('should support Disposable object returned from effect', async () => {
      await runSystemTest(
        (mockSource, log) =>
          pipe(
            mockSource,
            react({
              request: (state) => state,
              effect: (state) => {
                log(`effect:start:${state}`);
                return {
                  dispose: () => log(`effect:teardown:${state}`),
                };
              },
            }),
          ),
        {
          10: [
            observe(),
            source.observe({ emit: 'a' }),
            log('effect:start:a'),
            next('a'),
          ],
          20: [
            source.next('a|b'),
            log('effect:teardown:a'),
            log('effect:start:a|b'),
            next('a|b'),
          ],
          30: [
            dispose(),
            log('effect:teardown:a|b'),
            source.dispose(),
          ],
        },
      );
    });

    it('should support void / no teardown returned from effect', async () => {
      await runSystemTest(
        (mockSource, log) =>
          pipe(
            mockSource,
            react({
              request: (state) => state,
              effect: (state) => {
                log(`fire-and-forget:${state}`);
              },
            }),
          ),
        {
          10: [
            observe(),
            source.observe({ emit: 'a' }),
            log('fire-and-forget:a'),
            next('a'),
          ],
          20: [
            source.next('a|b'),
            log('fire-and-forget:a|b'),
            next('a|b'),
          ],
          30: [
            dispose(),
            source.dispose(),
          ],
        },
      );
    });

    it('should immediately dispose effect if store is disposed synchronously during effect creation', async () => {
      await runSystemTest(
        (mockSource, log, getStore) =>
          pipe(
            mockSource,
            react({
              request: (state) => state,
              effect: (state) => {
                log(`effect:start:${state}`);
                if (state === 'a|stop') {
                  getStore()?.dispose();
                }
                return () => log(`effect:teardown:${state}`);
              },
            }),
          ),
        {
          10: [
            observe(),
            source.observe({ emit: 'a' }),
            log('effect:start:a'),
            next('a'),
          ],
          20: [
            source.next('a|stop'),
            log('effect:teardown:a'),
            log('effect:start:a|stop'),
            source.dispose(),
            log('effect:teardown:a|stop'),
          ],
          30: [
            source.next('a|stop|b'),
          ],
        },
      );
    });
  });

  describe('Asynchronous Effects & Feedback Loop', () => {
    const { runSystemTest, observe, next, dispose, log, source } = setupTapeTest();

    const createAsyncFactory =
      ({ clearOnTeardown }: { clearOnTeardown: boolean }): SystemFactory<TapeState, TapeEvent> =>
      (mockSource, log) =>
        pipe(
          mockSource,
          react({
            request: headToken,
            effect: (token, dispatch) => {
              log(`effect:start:${token}`);
              const timer = setTimeout(() => {
                log(`effect:fire:${token}`);
                dispatch('done');
              }, 30);
              return () => {
                log(`effect:cancel:${token}`);
                if (clearOnTeardown) {
                  clearTimeout(timer);
                }
              };
            },
          }),
        );

    it('should handle async effect and dispatch result to source', async () => {
      await runSystemTest(createAsyncFactory({ clearOnTeardown: true }), {
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          log('effect:start:a'),
          next('a'),
        ],
        40: [
          log('effect:fire:a'),
          source.dispatch('done', { emit: 'a|done' }),
          next('a|done'),
        ],
        50: [
          dispose(),
          log('effect:cancel:a'),
          source.dispose(),
        ],
      });
    });

    it('should cancel in-flight async effect when new request arrives before completion', async () => {
      await runSystemTest(createAsyncFactory({ clearOnTeardown: true }), {
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          log('effect:start:a'),
          next('a'),
        ],
        20: [
          source.next('b'),
          log('effect:cancel:a'),
          log('effect:start:b'),
          next('b'),
        ],
        50: [
          log('effect:fire:b'),
          source.dispatch('done', { emit: 'b|done' }),
          next('b|done'),
        ],
        60: [
          dispose(),
          log('effect:cancel:b'),
          source.dispose(),
        ],
      });
    });

    it('should drop dispatch calls from stale effects if async timer was not cleared', async () => {
      await runSystemTest(createAsyncFactory({ clearOnTeardown: false }), {
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          log('effect:start:a'),
          next('a'),
        ],
        20: [
          source.next('b'),
          log('effect:cancel:a'),
          log('effect:start:b'),
          next('b'),
        ],
        40: [
          log('effect:fire:a'),
        ],
        50: [
          log('effect:fire:b'),
          source.dispatch('done', { emit: 'b|done' }),
          next('b|done'),
        ],
        60: [
          dispose(),
          log('effect:cancel:b'),
          source.dispose(),
        ],
      });
    });

    it('should drop dispatch calls if async effect resolves after store disposal', async () => {
      await runSystemTest(createAsyncFactory({ clearOnTeardown: false }), {
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          log('effect:start:a'),
          next('a'),
        ],
        20: [
          dispose(),
          log('effect:cancel:a'),
          source.dispose(),
        ],
        40: [
          log('effect:fire:a'),
        ],
      });
    });

    it('should allow effect to dispatch an array of events (batch dispatch)', async () => {
      await runSystemTest(
        (mockSource, log) =>
          pipe(
            mockSource,
            react({
              request: headToken,
              effect: (token, dispatch) => {
                log(`batch:start:${token}`);
                setTimeout(() => dispatch(['b', 'c']), 10);
              },
            }),
          ),
        {
          10: [
            observe(),
            source.observe({ emit: 'a' }),
            log('batch:start:a'),
            next('a'),
          ],
          20: [
            source.dispatch(['b', 'c']),
          ],
          30: [
            dispose(),
            source.dispose(),
          ],
        },
      );
    });
  });

  describe('Custom Equality Comparator (areEqual)', () => {
    const { runSystemTest, observe, next, dispose, log, source } = setupTapeTest();

    it('should use custom areEqual to prevent re-running effect on object identity change', async () => {
      await runSystemTest(
        (mockSource, log) =>
          pipe(
            mockSource,
            react({
              request: (state) => ({ token: state.split('|')[0] }),
              areEqual: (previous, current) => previous.token === current.token,
              effect: ({ token }) => {
                log(`effect:start:${token}`);
                return () => log(`effect:teardown:${token}`);
              },
            }),
          ),
        {
          10: [
            observe(),
            source.observe({ emit: 'a' }),
            log('effect:start:a'),
            next('a'),
          ],
          20: [
            source.next('a|b'),
            next('a|b'),
          ],
          30: [
            source.next('b'),
            log('effect:teardown:a'),
            log('effect:start:b'),
            next('b'),
          ],
          40: [
            dispose(),
            log('effect:teardown:b'),
            source.dispose(),
          ],
        },
      );
    });

    it('should re-trigger effect when areEqual is not provided and request returns a new object reference', async () => {
      await runSystemTest(
        (mockSource, log) =>
          pipe(
            mockSource,
            react({
              request: (state) => ({ token: state.split('|')[0] }),
              effect: ({ token }) => {
                log(`effect:start:${token}`);
                return () => log(`effect:teardown:${token}`);
              },
            }),
          ),
        {
          10: [
            observe(),
            source.observe({ emit: 'a' }),
            log('effect:start:a'),
            next('a'),
          ],
          20: [
            source.next('a|b'),
            log('effect:teardown:a'),
            log('effect:start:a'),
            next('a|b'),
          ],
          30: [
            dispose(),
            log('effect:teardown:a'),
            source.dispose(),
          ],
        },
      );
    });
  });

  describe('External Event Passthrough', () => {
    const { runSystemTest, observe, next, dispatch, dispose, source } = setupTapeTest(
      (mockSource) =>
        pipe(
          mockSource,
          react({
            request: () => null,
            effect: () => {},
          }),
        ),
    );

    it('should forward single and batch external dispatches to source', async () => {
      await runSystemTest({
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
          dispatch(['c', 'd']),
          source.dispatch(['c', 'd'], { emit: 'a|b|c|d' }),
          next('a|b|c|d'),
        ],
        40: [
          dispose(),
          source.dispose(),
        ],
        50: [
          dispatch('e'),
          source.next('a|b|c|d|e'),
        ],
      });
    });

    it('should not forward empty array dispatch to source', async () => {
      await runSystemTest({
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          next('a'),
        ],
        20: [
          dispatch([]),
        ],
        30: [
          dispose(),
          source.dispose(),
        ],
      });
    });
  });

  describe('Multiple Observers', () => {
    const {
      runSystemTest,
      observe,
      observe2,
      next,
      next2,
      dispatch,
      dispatch2,
      dispose,
      dispose2,
      log,
      source,
    } = setupTapeTest((mockSource, log) =>
      pipe(
        mockSource,
        react({
          request: (state) => state,
          effect: (state) => {
            log(`effect:start:${state}`);
            return () => log(`effect:teardown:${state}`);
          },
        }),
      ),
    );

    it('should maintain independent stores and effects for each observer', async () => {
      await runSystemTest({
        10: [
          observe(),
          source.observe({ emit: 'a' }),
          log('effect:start:a'),
          next('a'),

          observe2(),
          source.observe2({ emit: 'x' }),
          log('effect:start:x'),
          next2('x'),
        ],
        20: [
          dispatch('b'),
          source.dispatch('b', { emit: 'a|b' }),
          log('effect:teardown:a'),
          log('effect:start:a|b'),
          next('a|b'),

          dispatch2('y'),
          source.dispatch2('y', { emit: 'x|y' }),
          log('effect:teardown:x'),
          log('effect:start:x|y'),
          next2('x|y'),
        ],
        30: [
          dispose(),
          log('effect:teardown:a|b'),
          source.dispose(),
        ],
        40: [
          dispose2(),
          log('effect:teardown:x|y'),
          source.dispose2(),
        ],
      });
    });
  });
});
