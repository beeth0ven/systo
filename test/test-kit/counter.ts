import { scan, System } from "../../src/index.js";
import { 
  GetStore, 
  Log, 
  ScenarioTestKit, 
  setupScenario, 
  setupSystemTest, 
  SystemFactory, 
  SystemTestKitWithFactory, 
  SystemTestKitWithoutFactory,
} from "../test-utils/index.js";

type CounterState = number;
type CounterEvent = 'inc' | 'dec';

type CounterExtend = (
  base: System<CounterState, CounterEvent>,
  log: Log,
  getStore: GetStore<CounterState, CounterEvent>,
) => System<CounterState, CounterEvent>;

function reduceCounter(state: CounterState, event: CounterEvent): CounterState {
  switch (event) {
    case 'inc':
      return state + 1;
    case 'dec':
      return state - 1;
  }
}

function createCounterSystem(initialState: CounterState = 0): System<CounterState, CounterEvent> {
  return scan({ initialState, reduce: reduceCounter });
}

function setupCounterScenario(
  extend?: CounterExtend,
  initialState: CounterState = 0,
): ScenarioTestKit<CounterState, CounterEvent> {
  return setupScenario<CounterState, CounterEvent>((log, getStore) => {
    const base = createCounterSystem(initialState);
    return extend ? extend(base, log, getStore) : base;
  });
}

function setupCounterTest<State = CounterState, Event = CounterEvent>(
  systemFactory: SystemFactory<CounterState, CounterEvent, State, Event>
): SystemTestKitWithFactory<CounterState, CounterEvent, State, Event>;

function setupCounterTest<State = CounterState, Event = CounterEvent>(
): SystemTestKitWithoutFactory<CounterState, CounterEvent, State, Event>;

function setupCounterTest<State = CounterState, Event = CounterEvent>(
  systemFactory?: SystemFactory<CounterState, CounterEvent, State, Event>
) {
  return systemFactory
    ? setupSystemTest<CounterState, CounterEvent, State, Event>(systemFactory)
    : setupSystemTest<CounterState, CounterEvent, State, Event>();
}

export {
  CounterState,
  CounterEvent,
  CounterExtend,
  reduceCounter,
  createCounterSystem,
  setupCounterScenario,
  setupCounterTest,
};
