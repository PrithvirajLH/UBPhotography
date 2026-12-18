// Sample in-process fake for a Cloudflare Turnstile verification client (pattern for later tasks).
export interface TurnstileVerifier {
  verify(token: string, ip?: string): Promise<{ success: boolean }>;
}

export function createFakeTurnstile(validTokens: string[] = ['ok-token']): TurnstileVerifier {
  return { verify: async (token) => ({ success: validTokens.includes(token) }) };
}
