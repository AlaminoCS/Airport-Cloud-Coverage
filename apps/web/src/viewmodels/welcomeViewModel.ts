import { simulationApi, ApiError, type SimulationDto } from '../infrastructure/api';

export const DEFAULT_SIDE_LENGTH = 40;
export const MIN_SIDE_LENGTH = 20;
export const MAX_SIDE_LENGTH = 400;

export type WelcomeState = {
  sideLengthInput: string;
  loading: boolean;
  error: string | null;
  simulation: SimulationDto | null;
};

export function createWelcomeState(): WelcomeState {
  return {
    sideLengthInput: String(DEFAULT_SIDE_LENGTH),
    loading: false,
    error: null,
    simulation: null,
  };
}

export function validateSideLengthInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return 'Informe o lado N do mapa.';
  }
  const n = Number(trimmed);
  if (!Number.isInteger(n)) {
    return 'O lado do mapa deve ser um inteiro entre 20 e 400.';
  }
  if (n < MIN_SIDE_LENGTH || n > MAX_SIDE_LENGTH) {
    return 'O lado do mapa deve ser um inteiro entre 20 e 400.';
  }
  return null;
}

export async function submitWelcome(
  state: WelcomeState,
  create: typeof simulationApi.create = simulationApi.create.bind(simulationApi),
): Promise<WelcomeState> {
  const validationError = validateSideLengthInput(state.sideLengthInput);
  if (validationError) {
    return { ...state, error: validationError, loading: false };
  }

  const sideLength = Number(state.sideLengthInput.trim());
  try {
    const e2eSeed =
      import.meta.env.VITE_E2E === 'true' ? { activeDays: 5 } : undefined;
    const simulation = await create(sideLength, e2eSeed);
    return {
      ...state,
      loading: false,
      error: null,
      simulation,
    };
  } catch (err) {
    const message =
      err instanceof ApiError
        ? err.message
        : 'Não foi possível criar a simulação. Tente novamente.';
    return { ...state, loading: false, error: message };
  }
}
