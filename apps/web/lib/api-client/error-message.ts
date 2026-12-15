import axios from 'axios';

export function getErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;

  const data: unknown = error.response?.data;
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return fallback;
  if (!('error' in data) || data.error !== 'VALIDATION_ERROR' || !('details' in data)) {
    return fallback;
  }

  const { details } = data;
  if (
    !Array.isArray(details) ||
    details.length === 0 ||
    !details.every((detail) => typeof detail === 'string')
  ) {
    return fallback;
  }

  return details.join(' ');
}
