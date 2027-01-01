const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const TIMEOUT_MS = 60000;

/** Send a photo to the API. Rejects with an Error whose message can be shown to the user. */
export async function identifySnake(file) {
  const body = new FormData();
  body.append('image', file);

  let response;
  try {
    response = await fetch(`${API_URL}/v1/prediction`, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new Error(
      error.name === 'TimeoutError'
        ? 'The server took too long to answer. Please try again.'
        : 'The server cannot be reached. Check that the API is running and try again.',
      { cause: error },
    );
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.snake_type) {
    throw new Error(result?.error || `The server returned an error (${response.status}).`);
  }
  return result;
}