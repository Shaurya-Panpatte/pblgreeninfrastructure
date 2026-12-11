const BASE = './api/ranked';

async function call(path, body) {
  const options = { credentials: 'same-origin' };
  if (body !== undefined) {
    options.method = 'POST';
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }
  let response;
  let data;
  try {
    response = await fetch(`${BASE}${path}`, options);
    data = await response.json();
  } catch {
    throw new Error('Ranked service is unavailable. Guest expeditions work offline.');
  }
  if (!response.ok) {
    const error = new Error(data.error || 'Ranked service could not process that request.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const ranked = {
  status: () => call('/session'),
  register: (username, password) => call('/register', { username, password }),
  login: (username, password) => call('/login', { username, password }),
  logout: () => call('/logout', {}),
  start: (fresh = false) => call('/runs', { fresh }),
  action: (runId, event) => call(`/runs/${encodeURIComponent(runId)}/action`, event),
  board: (kind = 'overall') => call(`/boards?board=${encodeURIComponent(kind)}`),
};
