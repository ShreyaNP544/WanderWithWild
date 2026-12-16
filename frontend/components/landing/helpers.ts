// Adapted from overstory-studio-landing by Kedhareswer Naidu (MIT), https://kedhar.pages.dev

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** A seeded random number generator, so the drawn tree is the same on every render. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
