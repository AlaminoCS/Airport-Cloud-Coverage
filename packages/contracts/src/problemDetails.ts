export type ProblemFieldError = {
  field: string;
  message: string;
};

export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: ProblemFieldError[];
};

/** Alias used by the web client. */
export type ProblemDetailsDto = ProblemDetails;
