import {
  deriveStatus,
  forecastAlerts,
  type Alert,
  type AirportPlacement,
} from './alertForecast.js';
import { ashCellsAtDay } from './ashLifecycle.js';
import { Cell } from './cell.js';
import type { Placement } from './placementPolicy.js';
import type { SimulationStatus } from './simulationStatus.js';

export class SimulationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SimulationError';
  }
}

export type SimulationControls = {
  canAdvance: boolean;
  canRewind: boolean;
  canRestart: boolean;
};

export type SimulationProps = {
  id: string;
  sideLength: number;
  currentDay: number;
  activeDays: number;
  volcano: Cell;
  airports: AirportPlacement[];
};

/**
 * Rich Simulation aggregate (RN-01, RN-02).
 * `activeDays` is kept on the entity but must not be serialized publicly later.
 */
export class Simulation {
  readonly id: string;
  readonly sideLength: number;
  readonly activeDays: number;
  readonly volcano: Cell;
  readonly airports: AirportPlacement[];
  #currentDay: number;

  private constructor(props: SimulationProps) {
    this.id = props.id;
    this.sideLength = props.sideLength;
    this.activeDays = props.activeDays;
    this.volcano = props.volcano;
    this.airports = props.airports;
    this.#currentDay = props.currentDay;
  }

  static create(props: SimulationProps): Simulation {
    if (props.activeDays < 1) {
      throw new SimulationError('activeDays must be ≥ 1.');
    }
    if (props.currentDay < 0 || props.currentDay > props.activeDays + 2) {
      throw new SimulationError('currentDay fora dos limites permitidos.');
    }
    return new Simulation(props);
  }

  static fromPlacement(
    id: string,
    sideLength: number,
    placement: Placement,
    activeDays: number,
  ): Simulation {
    return Simulation.create({
      id,
      sideLength,
      currentDay: 0,
      activeDays,
      volcano: placement.volcano,
      airports: placement.airports,
    });
  }

  get currentDay(): number {
    return this.#currentDay;
  }

  get maxDay(): number {
    return this.activeDays + 2;
  }

  status(): SimulationStatus {
    return deriveStatus(this.#currentDay, this.activeDays);
  }

  ashCells(): Cell[] {
    return ashCellsAtDay(
      this.volcano,
      this.sideLength,
      this.#currentDay,
      this.activeDays,
    );
  }

  forecast(): Alert[] {
    return forecastAlerts(
      this.status(),
      this.#currentDay,
      this.activeDays,
      this.volcano,
      this.airports,
      this.sideLength,
    );
  }

  controls(): SimulationControls {
    return {
      canAdvance: this.#currentDay < this.maxDay,
      canRewind: this.#currentDay > 0,
      canRestart: true,
    };
  }

  messages(): string[] {
    const status = this.status();
    if (status === 'day0') {
      return [];
    }
    if (status === 'erupting') {
      return ['O vulcão entrou em erupção. Monitore o alerta preventivo.'];
    }
    if (status === 'activityEnded') {
      return ['A atividade vulcânica encerrou. As nuvens de cinza pararam de se expandir.'];
    }
    return [
      'As nuvens de cinza se dissiparam. Os voos estão novamente liberados.',
    ];
  }

  advance(): void {
    if (!this.controls().canAdvance) {
      throw new SimulationError(
        'Não é permitido avançar além do dia em que os voos estão liberados.',
      );
    }
    this.#currentDay += 1;
  }

  rewind(): void {
    if (!this.controls().canRewind) {
      throw new SimulationError('Não é permitido voltar para antes do Dia 0.');
    }
    this.#currentDay -= 1;
  }
}
