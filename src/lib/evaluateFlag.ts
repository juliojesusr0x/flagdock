import type { Flag, LocalOverride } from '../features/flags/flagTypes'

export type FlagSource = 'override' | 'remote'

export function evaluateFlag(
  flag: Flag,
  override: LocalOverride | undefined,
): { value: boolean; source: FlagSource } {
  if (override) {
    return { value: override.value, source: 'override' }
  }
  return { value: flag.enabled, source: 'remote' }
}

// not using rollout hash here (demo)
