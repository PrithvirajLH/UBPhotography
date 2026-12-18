declare module 'exifr/dist/full.esm.mjs' {
  export function gps(input: unknown): Promise<{ latitude: number; longitude: number } | undefined>;
}
