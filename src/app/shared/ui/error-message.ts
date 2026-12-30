import { HttpErrorResponse } from '@angular/common/http';

/** Motivo que da la API cuando rechaza la petición (400, 404 o 409); en otro caso, el texto alternativo. */
export function errorMessage(error: unknown, fallback: string): string {
  const explained = error instanceof HttpErrorResponse && [400, 404, 409].includes(error.status);
  const message = explained ? error.error?.message : undefined;
  return typeof message === 'string' ? message : fallback;
}
