export type CellDto = { row: number; col: number };

export type AirportDto = { name: string; row: number; col: number };

export type EruptingAlertDto = {
  airport: string;
  daysUntilAffected: number;
  affected: boolean;
};

export type PostActivityAlertDto = {
  airport: string;
  outcome: 'affected' | 'notAffected';
};

export type AlertDto = EruptingAlertDto | PostActivityAlertDto;

export type SimulationControlsDto = {
  canAdvance: boolean;
  canRewind: boolean;
  canRestart: boolean;
};

export type SimulationStatusDto =
  | 'day0'
  | 'erupting'
  | 'activityEnded'
  | 'cleared';

export type SimulationDto = {
  id: string;
  sideLength: number;
  currentDay: number;
  status: SimulationStatusDto;
  volcano: CellDto;
  airports: AirportDto[];
  ashCells: CellDto[];
  alerts: AlertDto[];
  messages: string[];
  controls: SimulationControlsDto;
};

export type ProblemDetailsDto = {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: Array<{ field: string; message: string }>;
};
