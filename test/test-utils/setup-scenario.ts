import { createScenarioEvents } from "./events.js";
import { runSystemTest } from './tester.js';
import { ScenarioSystem, ScenarioTimeline } from "./types.js";

type ScenarioEventsKit<State, Event> = ReturnType<typeof createScenarioEvents<State, Event>>;

type ScenarioTestKit<State, Event> = 
  & ScenarioEventsKit<State, Event>
  & { runScenario: (timeline: ScenarioTimeline<State, Event>) => Promise<void>, }

function setupScenario<State, Event>(
  system: ScenarioSystem<State, Event>
): ScenarioTestKit<State, Event> {
  return {
    ...createScenarioEvents<State, Event>(),
    runScenario: (timeline): Promise<void> => runSystemTest<never, never, State, Event>({
      systemFactory: (_mockSource, log, getStore) => 
        typeof system === 'function' ? system(log, getStore) : system,
      timeline,
    }),
  };
}

export {
  ScenarioEventsKit,
  ScenarioTestKit, 
  setupScenario,
};