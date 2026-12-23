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

type TapeState = string;
type TapeEvent = string;

type TapeExtend = (
  base: System<TapeState, TapeEvent>,
  log: Log,
  getStore: GetStore<TapeState, TapeEvent>,
) => System<TapeState, TapeEvent>;

function reduceTape(state: TapeState, event: TapeEvent): TapeState {
  return `${state}|${event}`;
}

function createTapeSystem(initialState: TapeState = 'a'): System<TapeState, TapeEvent> {
  return scan({ initialState, reduce: reduceTape });
}

function setupTapeScenario(
  extend?: TapeExtend,
  initialState: TapeState = 'a',
): ScenarioTestKit<TapeState, TapeEvent> {
  return setupScenario<TapeState, TapeEvent>((log, getStore) => {
    const base = createTapeSystem(initialState);
    return extend ? extend(base, log, getStore) : base;
  });
}

function setupTapeTest<State = TapeState, Event = TapeEvent>(
  systemFactory: SystemFactory<TapeState, TapeEvent, State, Event>,
): SystemTestKitWithFactory<TapeState, TapeEvent, State, Event>;

function setupTapeTest<State = TapeState, Event = TapeEvent>(
): SystemTestKitWithoutFactory<TapeState, TapeEvent, State, Event>;

function setupTapeTest<State = TapeState, Event = TapeEvent>(
  systemFactory?: SystemFactory<TapeState, TapeEvent, State, Event>
) {
  return systemFactory
    ? setupSystemTest<TapeState, TapeEvent, State, Event>(systemFactory)
    : setupSystemTest<TapeState, TapeEvent, State, Event>();
}

type SourceTapeState = { source: TapeState };
type LocalTapeState = { local: TapeState };
type SlicedTapeState = SourceTapeState & LocalTapeState;

type SourceTapeEvent = 'a' | 'b' | 'c' | 'd' | 'e' | 'f';
type LocalTapeEvent = 'x' | 'y' | 'z';
type SlicedTapeEvent = SourceTapeEvent | LocalTapeEvent;

function setupSlicedTapeTest<State = SlicedTapeState, Event = SlicedTapeEvent>(
  systemFactory: SystemFactory<SourceTapeState, SourceTapeEvent, State, Event>
): SystemTestKitWithFactory<SourceTapeState, SourceTapeEvent, State, Event>;

function setupSlicedTapeTest<State = SlicedTapeState, Event = SlicedTapeEvent>(
): SystemTestKitWithoutFactory<SourceTapeState, SourceTapeEvent, State, Event>;

function setupSlicedTapeTest<State = SlicedTapeState, Event = SlicedTapeEvent>(
  systemFactory?: SystemFactory<SourceTapeState, SourceTapeEvent, State, Event>
) {
  return systemFactory
    ? setupSystemTest<SourceTapeState, SourceTapeEvent, State, Event>(systemFactory)
    : setupSystemTest<SourceTapeState, SourceTapeEvent, State, Event>();
}

export {
  TapeState,
  TapeEvent,
  TapeExtend,
  reduceTape,
  createTapeSystem,
  setupTapeScenario,
  setupTapeTest,
  SourceTapeState,
  LocalTapeState,
  SlicedTapeState,
  SourceTapeEvent,
  LocalTapeEvent,
  SlicedTapeEvent,
  setupSlicedTapeTest,
};
