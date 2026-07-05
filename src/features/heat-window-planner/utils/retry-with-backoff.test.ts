import { describe, expect, it, vi } from 'vitest';

import { isRateLimitError, retryWithBackoff } from './retry-with-backoff';

describe(isRateLimitError.name, () => {
  it('should detect HTTP 429 status codes', () => {
    expect(isRateLimitError({ status: 429 })).toBe(true);
    expect(isRateLimitError({ statusCode: 429 })).toBe(true);
    expect(isRateLimitError({ message: 'Request failed with status 429' })).toBe(true);
    expect(isRateLimitError({ status: 500 })).toBe(false);
  });
});

describe(retryWithBackoff.name, () => {
  it('should return the result on the first successful attempt', async () => {
    const operation = vi.fn(() => Promise.resolve('ok'));

    const result = await retryWithBackoff(operation, {
      maxAttempts: 3,
      baseDelayMs: 10,
      maxDelayMs: 100,
      sleep: async () => undefined,
    });

    expect(result).toBe('ok');
    expect(operation).toHaveBeenCalledTimes(1);
  });

  it('should retry rate-limited operations with exponential backoff and jitter', async () => {
    const sleeps: number[] = [];
    const operation = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce({ status: 429 })
      .mockRejectedValueOnce({ status: 429 })
      .mockResolvedValueOnce('ok');

    const result = await retryWithBackoff(
      operation,
      {
        maxAttempts: 4,
        baseDelayMs: 100,
        maxDelayMs: 1_000,
        sleep: async (delayMs: number) => {
          sleeps.push(delayMs);
        },
        random: () => 0.5,
      },
    );

    expect(result).toBe('ok');
    expect(operation).toHaveBeenCalledTimes(3);
    expect(sleeps).toEqual([150, 250]);
  });

  it('should respect Retry-After headers when present', async () => {
    const sleeps: number[] = [];
    const operation = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce({ status: 429, retryAfter: 2 })
      .mockResolvedValueOnce('ok');

    await retryWithBackoff(operation, {
      maxAttempts: 3,
      baseDelayMs: 100,
      maxDelayMs: 5_000,
      sleep: async (delayMs: number) => {
        sleeps.push(delayMs);
      },
    });

    expect(sleeps).toEqual([2_000]);
  });

  it('should throw non-retryable errors immediately', async () => {
    const operation = vi.fn(() => Promise.reject(new Error('network failure')));

    await expect(
      retryWithBackoff(operation, {
        maxAttempts: 3,
        baseDelayMs: 10,
        maxDelayMs: 100,
        sleep: async () => undefined,
      }),
    ).rejects.toThrow('network failure');

    expect(operation).toHaveBeenCalledTimes(1);
  });
});
