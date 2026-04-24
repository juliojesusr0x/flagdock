import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { getSeedAuditLog, getSeedFlags } from './flagData'
import type { AuditEvent, Environment, LocalOverride, Flag } from './flagTypes'

const ACTOR = 'you@local'

function nowIso() {
  return new Date().toISOString()
}

function newId() {
  return crypto.randomUUID()
}

function newAudit(
  e: Pick<AuditEvent, 'flagKey' | 'type'> & {
    meta?: AuditEvent['meta']
  },
): AuditEvent {
  return {
    id: newId(),
    at: nowIso(),
    actor: ACTOR,
    ...e,
  }
}

const seedFlags = getSeedFlags()
const devKeys = seedFlags
  .filter((f) => f.environment === 'development')
  .map((f) => f.key)

type FlagState = {
  flags: Flag[]
  overrides: Record<string, LocalOverride>
  auditLog: AuditEvent[]
  selectedFlagKey: string | null
  currentEnvironment: Environment
  selectFlag: (key: string | null) => void
  setEnvironment: (env: Environment) => void
  toggleFlag: (key: string) => void
  setRollout: (key: string, percentage: number) => void
  applyOverride: (key: string, value: boolean) => void
  removeOverride: (key: string) => void
}

export const useFlagStore = create<FlagState>()(
  persist(
    (set, get) => ({
      flags: seedFlags,
      overrides: {},
      auditLog: getSeedAuditLog(),
      currentEnvironment: 'development',
      selectedFlagKey: devKeys[0] ?? null,

      selectFlag: (key) => set({ selectedFlagKey: key }),

      setEnvironment: (env) => {
        const visible = get().flags.filter((f) => f.environment === env)
        const current = get().selectedFlagKey
        const nextKey =
          current && visible.some((f) => f.key === current)
            ? current
            : (visible[0]?.key ?? null)
        set({ currentEnvironment: env, selectedFlagKey: nextKey })
      },

      toggleFlag: (key) => {
        set((s) => {
          const target = s.flags.find((f) => f.key === key)
          if (!target) return s
          const nextEnabled = !target.enabled
          const flags = s.flags.map((f) =>
            f.key === key
              ? { ...f, enabled: nextEnabled, updatedAt: nowIso() }
              : f,
          )
          const audit = newAudit({
            flagKey: key,
            type: nextEnabled ? 'enabled' : 'disabled',
          })
          return {
            flags,
            auditLog: [audit, ...s.auditLog],
          }
        })
      },

      setRollout: (key, percentage) => {
        set((s) => {
          const target = s.flags.find((f) => f.key === key)
          if (!target) return s
          const from = target.rolloutPercentage
          if (from === percentage) return s
          const flags = s.flags.map((f) =>
            f.key === key
              ? { ...f, rolloutPercentage: percentage, updatedAt: nowIso() }
              : f,
          )
          const audit = newAudit({
            flagKey: key,
            type: 'rollout_changed',
            meta: { from, to: percentage },
          })
          return {
            flags,
            auditLog: [audit, ...s.auditLog],
          }
        })
      },

      applyOverride: (key, value) => {
        set((s) => {
          const override: LocalOverride = { value, setAt: nowIso() }
          const audit = newAudit({
            flagKey: key,
            type: 'override_applied',
            meta: { value },
          })
          return {
            overrides: { ...s.overrides, [key]: override },
            auditLog: [audit, ...s.auditLog],
          }
        })
      },

      removeOverride: (key) => {
        set((s) => {
          if (!s.overrides[key]) return s
          const next = { ...s.overrides }
          delete next[key]
          const audit = newAudit({ flagKey: key, type: 'override_removed' })
          return {
            overrides: next,
            auditLog: [audit, ...s.auditLog],
          }
        })
      },
    }),
    {
      name: 'flagdock-overrides',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ overrides: s.overrides }),
    },
  ),
)
