const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400;

/** Simulates network latency so loading states are visible. */
export function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
}
