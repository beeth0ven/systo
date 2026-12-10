import { expect, vi } from "vitest";
import { EventOrEvents, Observer, Store, System } from "../../src/index.js";
import { Input, InputTimeline, Output, OutputTimeline, SourceEmission, SystemFactory, TestEvent, TestTimeline } from "./types.js";

interface SystemTestConfig<
  SourceState,
  SourceEvent,
  State = SourceState,
  Event = SourceEvent
> {
  systemFactory: SystemFactory<SourceState, SourceEvent, State, Event>;
  timeline: TestTimeline<SourceState, SourceEvent, State, Event>;
}

interface QueuedEmission<SourceState> {
  time: number;
  emission?: SourceEmission<SourceState>;
}

const INPUT_TYPES: ReadonlySet<string> = new Set<Input<unknown, unknown>['type']>([
  'observe',
  'observe2',
  'dispatch',
  'dispatch2',
  'dispose',
  'dispose2',
  'source.next',
  'source.next2',
]);

function isInput<SourceState, SourceEvent, State, Event>(
  event: TestEvent<SourceState, SourceEvent, State, Event>,
): event is Input<SourceState, Event> {
  return INPUT_TYPES.has(event.type);
}

class Tester<
  SourceState,
  SourceEvent,
  State = SourceState,
  Event = SourceEvent,
> {
  public readonly mainInputs: InputTimeline<SourceState, Event> = {};
  public readonly expectedOutputs: OutputTimeline<SourceEvent, State> = {};
  public readonly outputs: OutputTimeline<SourceEvent, State> = {};

  private readonly observeEmissionQueues: Record<1 | 2, QueuedEmission<SourceState>[]> = {
    1: [],
    2: [],
  };
  private readonly dispatchEmissionQueues: Record<1 | 2, QueuedEmission<SourceState>[]> = {
    1: [],
    2: [],
  };

  private readonly startTime = Date.now();
  private store?: Store<State, Event>;
  private store2?: Store<State, Event>;
  private sourceNext?: (value: SourceState) => void;
  private sourceNext2?: (value: SourceState) => void;

  private readonly observer: Observer<State> = {
    next: (state) => this.record({ type: 'next', state }),
  };

  private readonly observer2: Observer<State> = {
    next: (state) => this.record({ type: 'next2', state }),
  };

  constructor(
    private readonly config: SystemTestConfig<SourceState, SourceEvent, State, Event>,
  ) {
    for (const [timeKey, events] of Object.entries(config.timeline)) {
      const time = Number(timeKey);
      for (const event of events) {
        if (isInput(event)) {
          (this.mainInputs[time] ??= []).push(event);
        } else {
          this.registerExpectedOutput(time, event);
        }
      }
    }
  }

  private registerExpectedOutput(
    time: number,
    event: Exclude<TestEvent<SourceState, SourceEvent, State, Event>, Input<SourceState, Event>>
  ): void {
    switch (event.type) {
      case 'source.observe':
      case 'source.observe2': {
        const target: 1 | 2 = event.type === 'source.observe' ? 1 : 2;
        (this.expectedOutputs[time] ??= []).push({ type: event.type });
        this.observeEmissionQueues[target].push({ time, emission: event.emission });
        break;
      }
      case 'source.dispatch':
      case 'source.dispatch2': {
        const target: 1 | 2 = event.type === 'source.dispatch' ? 1 : 2;
        (this.expectedOutputs[time] ??= []).push({ type: event.type, event: event.event });
        this.dispatchEmissionQueues[target].push({ time, emission: event.emission });
        break;
      }
      default:
        (this.expectedOutputs[time] ??= []).push(event);
        break;
    }
  }

  private _system?: System<State, Event>;
  private get system(): System<State, Event> {
    if (!this._system) {
      const mockSource: System<SourceState, SourceEvent> = {
        observe: (observer: Observer<SourceState>) => {
          const isFirst = !this.sourceNext;
          const target: 1 | 2 = isFirst ? 1 : 2;
          const sourceNext = (value: SourceState) => {
            observer.next(value);
          };

          if (isFirst) {
            this.sourceNext = sourceNext;
            this.record({ type: 'source.observe' });
          } else if (!this.sourceNext2) {
            this.sourceNext2 = sourceNext;
            this.record({ type: 'source.observe2' });
          } else {
            throw new Error('Tester only supports up to 2 source connections.');
          }

          this.consumeEmission(this.observeEmissionQueues[target], sourceNext);

          return {
            dispatch: (event: EventOrEvents<SourceEvent>) => {
              this.record({
                type: target === 1 ? 'source.dispatch' : 'source.dispatch2',
                event,
              });
              this.consumeEmission(this.dispatchEmissionQueues[target], sourceNext);
            },
            dispose: () => {
              this.record({
                type: target === 1 ? 'source.dispose' : 'source.dispose2',
              });
            },
          };
        },
      };

      const log = (message: string) => this.record({ type: 'log', message });
      const getStore = (target: 1 | 2 = 1) => (target === 1 ? this.store : this.store2);
      this._system = this.config.systemFactory(mockSource, log, getStore);
    }
    return this._system;
  }

  private consumeEmission(
    queue: QueuedEmission<SourceState>[],
    emit: (state: SourceState) => void,
  ): void {
    while (queue[0] && queue[0].time < this.time) {
      queue.shift();
    }
    if (queue[0] && queue[0].time === this.time) {
      const { emission } = queue.shift()!;
      if (emission) {
        emit(emission.emit);
      }
    }
  }

  private executeInput(input: Input<SourceState, Event>): void {
    switch (input.type) {
      case 'observe':
        this.store = this.system.observe(this.observer);
        break;
      case 'observe2':
        this.store2 = this.system.observe(this.observer2);
        break;
      case 'dispatch':
        this.store?.dispatch(input.event);
        break;
      case 'dispatch2':
        this.store2?.dispatch(input.event);
        break;
      case 'dispose':
        this.store?.dispose();
        break;
      case 'dispose2':
        this.store2?.dispose();
        break;
      case 'source.next':
        this.sourceNext?.(input.state);
        break;
      case 'source.next2':
        this.sourceNext2?.(input.state);
        break;
    }
  }

  private get time(): number {
    return Date.now() - this.startTime;
  }

  private record(output: Output<SourceEvent, State>): void {
    (this.outputs[this.time] ??= []).push(output);
  }

  schedule(): void {
    for (const [timeKey, inputs] of Object.entries(this.mainInputs)) {
      const time = Number(timeKey);
      for (const input of inputs) {
        setTimeout(() => this.executeInput(input), time);
      }
    }
  }
}

async function runSystemTest<
  SourceState,
  SourceEvent,
  State = SourceState,
  Event = SourceEvent,
>(config: SystemTestConfig<SourceState, SourceEvent, State, Event>): Promise<void> {
  vi.useFakeTimers();
  const tester = new Tester(config);
  try {
    tester.schedule();
    const maxTime = Math.max(0, ...Object.keys(config.timeline).map(Number));
    await vi.advanceTimersByTimeAsync(maxTime + 990); // for delay operators
    expect(tester.outputs).toEqual(tester.expectedOutputs);
  } finally {
    vi.useRealTimers();
  }
}

export { SystemTestConfig, runSystemTest };
