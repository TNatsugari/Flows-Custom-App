export type RetryWithBackoffOptions = {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  sleep?: (delayMs: number) => Promise<void>;
  random?: () => number;
};

const defaultSleep = (delayMs: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isRateLimitError(error: unknown): boolean {
  if (!isRecord(error)) {
    return false;
  }

  const status = error.status ?? error.statusCode;
  if (status === 429) {
    return true;
  }

  if (typeof error.message === 'string' && error.message.includes('429')) {
    return true;
  }

  return false;
}

function readRetryAfterMs(error: unknown): number | null {
  if (!isRecord(error)) {
    return null;
  }

  const retryAfter = error.retryAfter ?? error['retry-after'];
  if (typeof retryAfter === 'number' && retryAfter > 0) {
    return retryAfter * 1000;
  }
  if (typeof retryAfter === 'string') {
    const seconds = Number(retryAfter);
    if (!Number.isNaN(seconds) && seconds > 0) {
      return seconds * 1000;
    }
  }

  return null;
}

function computeBackoffDelayMs(
  attempt: number,
  options: RetryWithBackoffOptions,
  error: unknown,
): number {
  const retryAfterMs = readRetryAfterMs(error);
  if (retryAfterMs !== null) {
    return Math.min(retryAfterMs, options.maxDelayMs);
  }

  const random = options.random ?? Math.random;
  const exponential = options.baseDelayMs * 2 ** (attempt - 1);
  const jitter = random() * options.baseDelayMs;
  return Math.min(exponential + jitter, options.maxDelayMs);
}

export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  options: RetryWithBackoffOptions,
  isRetryable: (error: unknown) => boolean = isRateLimitError,
): Promise<T> {
  const sleep = options.sleep ?? defaultSleep;
  let lastError: unknown;

  for (let attempt = 1; attempt <= options.maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error: unknown) {
      lastError = error;
      const shouldRetry = isRetryable(error) && attempt < options.maxAttempts;
      if (!shouldRetry) {
        throw error;
      }
      const delayMs = computeBackoffDelayMs(attempt, options, error);
      await sleep(delayMs);
    }
  }

  throw lastError;
}
