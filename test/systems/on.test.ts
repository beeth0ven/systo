import { describe, it } from 'vitest';
import { on, pipe } from '../../src/index.js';
import { setupSystemTest } from '../test-utils/index.js';

describe('On', () => {
  
  const { runSystemTest, observe, next, dispatch, dispose, log, source } = setupSystemTest<string, string>(
    (mockSource, log) => pipe(
      mockSource,
      on({
        init: () => log('init'),
        next: (state) => log(`next: ${state}`),
        dispatch: (event) => log(`dispatch: ${event}`),
        dispose: () => log('dispose'),
      }),
    ),
  );

  it('should call init, next, dispatch, and dispose callbacks', async () => {
    await runSystemTest({
      10: [
        observe(),
        log('init'),
        source.observe({ emit: 'a' }),
        log('next: a'),
        next('a'),
      ],
      20: [
        dispatch('b'),
        log('dispatch: b'),
        source.dispatch('b', { emit: 'a|b' }),
        log('next: a|b'),
        next('a|b'),
      ],
      30: [
        dispose(),
        log('dispose'),
        source.dispose(),
      ],
      40: [
        dispatch('c'),
        // Ignore after disposal
      ],
      50: [
        source.next('a|b|c'),
        // Ignore after disposal
      ],
      60: [
        dispose(),
        // Ignore after disposal
      ],
    });
  });
});