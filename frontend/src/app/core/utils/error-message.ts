import { HttpErrorResponse } from '@angular/common/http';
import { IApiError } from '../models/response.model';

export function getErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Cannot reach the server. Check your connection and try again.';
    }
    const body = err.error as Partial<IApiError> | null;
    if (body?.message) {
      return body.message;
    }
  }
  return 'Something went wrong. Please try again.';
}
