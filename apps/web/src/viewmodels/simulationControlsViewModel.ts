import {
  ApiError,
  simulationApi,
  type SimulationDto,
} from '../infrastructure/api';

export type SimulationControlsState = {
  simulation: SimulationDto;
  loading: boolean;
  error: string | null;
};

export async function advanceSimulation(
  state: SimulationControlsState,
  advance: typeof simulationApi.advance = simulationApi.advance.bind(simulationApi),
): Promise<SimulationControlsState> {
  if (!state.simulation.controls.canAdvance) {
    return { ...state, error: 'Não é possível avançar neste dia.' };
  }
  try {
    const simulation = await advance(state.simulation.id);
    return { simulation, loading: false, error: null };
  } catch (err) {
    return {
      ...state,
      loading: false,
      error: err instanceof ApiError ? err.message : 'Falha ao avançar o dia.',
    };
  }
}

export async function rewindSimulation(
  state: SimulationControlsState,
  rewind: typeof simulationApi.rewind = simulationApi.rewind.bind(simulationApi),
): Promise<SimulationControlsState> {
  if (!state.simulation.controls.canRewind) {
    return { ...state, error: 'Não é possível voltar antes do Dia 0.' };
  }
  try {
    const simulation = await rewind(state.simulation.id);
    return { simulation, loading: false, error: null };
  } catch (err) {
    return {
      ...state,
      loading: false,
      error: err instanceof ApiError ? err.message : 'Falha ao voltar o dia.',
    };
  }
}

export type RestartResult = {
  ok: boolean;
  error: string | null;
};

export async function restartSimulation(
  state: SimulationControlsState,
  restart: typeof simulationApi.restart = simulationApi.restart.bind(simulationApi),
): Promise<RestartResult> {
  if (!state.simulation.controls.canRestart) {
    return { ok: false, error: 'Reinício indisponível no momento.' };
  }
  try {
    await restart(state.simulation.id);
    return { ok: true, error: null };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof ApiError ? err.message : 'Falha ao reiniciar a simulação.',
    };
  }
}
