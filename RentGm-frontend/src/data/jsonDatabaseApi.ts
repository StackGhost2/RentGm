const API_URL = (import.meta.env.VITE_DEMO_API_URL || '')
  .replace(/\/$/, '');
const RECORD_ID = 'current';
const writeQueues = new Map<string, Promise<void>>();

export const loadJsonDatabase = async <T>(
  resource: string,
  isDatabase: (value: unknown) => value is T,
): Promise<T> => {
  const response = await fetch(`${API_URL}/${resource}/${RECORD_ID}`);

  if (response.status === 404) {
    throw new Error(`The ${resource} record is missing from the local JSON database.`);
  }

  if (!response.ok) {
    throw new Error(`Could not load ${resource} from the local JSON database (${response.status}).`);
  }

  const record: unknown = await response.json();
  if (typeof record !== 'object' || record === null || !('data' in record) || !isDatabase(record.data)) {
    throw new Error(`The ${resource} record has an invalid JSON database format.`);
  }
  return record.data;
};

export const saveJsonDatabase = <T>(resource: string, data: T): void => {
  const previous = writeQueues.get(resource) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(async () => {
      const response = await fetch(`${API_URL}/${resource}/${RECORD_ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: RECORD_ID, data }),
      });
      if (!response.ok) {
        throw new Error(`Could not save ${resource} to the local JSON database (${response.status}).`);
      }
    })
    .catch((error: unknown) => {
      const message = error instanceof Error
        ? error.message
        : `Could not save ${resource} to the local JSON database.`;
      window.dispatchEvent(new CustomEvent('rentgm-api-error', { detail: message }));
    });
  writeQueues.set(resource, next);
};
