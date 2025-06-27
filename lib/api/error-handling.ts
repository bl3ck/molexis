// API error handling utilities
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public type: 'not_found' | 'server_error' | 'network_error' | 'validation_error' = 'network_error'
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function handleApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof Error) {
    // Detect error types from message content
    if (error.message.includes('not found')) {
      return new ApiError(error.message, 404, 'not_found');
    }
    if (error.message.includes('Server error')) {
      return new ApiError(error.message, 500, 'server_error');
    }
    if (error.message.includes('incomplete')) {
      return new ApiError(error.message, 400, 'validation_error');
    }
    
    return new ApiError(error.message, undefined, 'network_error');
  }

  return new ApiError('An unexpected error occurred', undefined, 'network_error');
}

export function getErrorDisplayMessage(error: ApiError, substanceName?: string): string {
  switch (error.type) {
    case 'not_found':
      return substanceName 
        ? `Substance "${substanceName}" not found. Please check the name and try again.`
        : 'Substance not found. Please check the name and try again.';
    case 'server_error':
      return 'Server error occurred. Please try again later.';
    case 'validation_error':
      return 'The substance data is incomplete or invalid.';
    case 'network_error':
    default:
      return 'Network error occurred. Please check your connection and try again.';
  }
}
