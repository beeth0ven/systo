import { describe, it } from 'vitest';
import { scan } from '../../src/index.js';
import { reduceTape, TapeEvent, TapeState } from '../test-kit/index.js';
import { setupScenario } from '../test-utils/index.js';

describe('Scan', () => {
  const system = scan<TapeState, TapeEvent>({
    initialState: 'a',
    reduce: reduceTape,
  });
  const { runScenario, observe, next, dispatch, dispose } = setupScenario(system);

  it('should accumulate events into state.', async () => {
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
        dispatch('c'),
        next('a|b|c'),
      ],
      40: [
        dispose(),
      ],
      50: [
        dispatch('d'),
        // Ignore after disposal
      ],
    });
  });
});