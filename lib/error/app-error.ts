export interface ApiErrorResponse {
  success: false;

  error: {
    errorCode: number;
    errorMessage: string;
    subErrorCode: number;
    subErrorMessage: string;
  };

  devError?: unknown;

  timestamp: string;
}

export interface ApiError {
  errorCode: number;
  errorMessage: string;
  subErrorCode: number;
  subErrorMessage: string;
}

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly apiError: ApiError,
    public readonly devError?: unknown,
    public readonly timestamp?: string,
  ) {
    super(apiError.subErrorMessage || apiError.errorMessage);

    this.name = "AppError";
  }

  get errorCode() {
    return this.apiError.errorCode;
  }

  get errorMessage() {
    return this.apiError.errorMessage;
  }

  get subErrorCode() {
    return this.apiError.subErrorCode;
  }

  get subErrorMessage() {
    return this.apiError.subErrorMessage;
  }
}
