import { z } from 'zod'
import type { AuditEvent, Environment, Flag } from './flagTypes'

const environmentSchema: z.ZodType<Environment> = z.union([
  z.literal('development'),
  z.literal('staging'),
  z.literal('production'),
])

const flagSchema = z.object({
  key: z.string().min(1),
  description: z.string(),
  enabled: z.boolean(),
  environment: environmentSchema,
  rolloutPercentage: z.number().min(0).max(100),
  owner: z.string(),
  updatedAt: z.string().datetime(),
})

const auditEventSchema = z.object({
  id: z.string().uuid(),
  flagKey: z.string(),
  type: z.enum([
    'created',
    'enabled',
    'disabled',
    'rollout_changed',
    'override_applied',
    'override_removed',
  ]),
  meta: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean()]),
    )
    .optional(),
  at: z.string().datetime(),
  actor: z.string(),
}) satisfies z.ZodType<AuditEvent>

const seedFlagsRaw: Flag[] = [
  {
    key: 'new_dashboard',
    description: 'Next-gen dashboard layout for account overview.',
    enabled: true,
    environment: 'development',
    rolloutPercentage: 0,
    owner: 'ana@team.local',
    updatedAt: '2026-04-10T18:00:00.000Z',
  },
  {
    key: 'realtime_reports',
    description: 'WebSocket-based report refresh in analytics.',
    enabled: false,
    environment: 'development',
    rolloutPercentage: 25,
    owner: 'bruno@team.local',
    updatedAt: '2026-04-08T14:20:00.000Z',
  },
  {
    key: 'ai_summary',
    description: 'AI-generated summary blurb in the demo product card.',
    enabled: true,
    environment: 'development',
    rolloutPercentage: 10,
    owner: 'carla@team.local',
    updatedAt: '2026-04-11T09:15:00.000Z',
  },
  {
    key: 'beta_navigation',
    description: 'Experimental nav structure for product areas.',
    enabled: false,
    environment: 'development',
    rolloutPercentage: 0,
    owner: 'dev@team.local',
    updatedAt: '2026-04-05T11:00:00.000Z',
  },
  {
    key: 'checkout_v2',
    description: 'New checkout step flow (staging canary).',
    enabled: true,
    environment: 'staging',
    rolloutPercentage: 50,
    owner: 'ana@team.local',
    updatedAt: '2026-04-09T16:45:00.000Z',
  },
  {
    key: 'dark_mode',
    description: 'System-aware dark mode for internal tools.',
    enabled: false,
    environment: 'production',
    rolloutPercentage: 100,
    owner: 'bruno@team.local',
    updatedAt: '2026-04-12T10:00:00.000Z',
  },
]

const seedAuditRaw: AuditEvent[] = [
  {
    id: '7c9e0b2a-1d4e-4f2a-9b8c-3e5f6a7b8c9d',
    flagKey: 'new_dashboard',
    type: 'created',
    at: '2026-04-10T15:00:00.000Z',
    actor: 'system@flagdock',
  },
  {
    id: '8d0e1b3a-2e4f-5a3a-0c7d-4a6a8b0c1d2e',
    flagKey: 'realtime_reports',
    type: 'created',
    at: '2026-04-08T12:00:00.000Z',
    actor: 'system@flagdock',
  },
  {
    id: '9e0f1c2b-3f5a-6b1b-0d6e-5b0b9a1b2c3a',
    flagKey: 'ai_summary',
    type: 'enabled',
    at: '2026-04-10T20:00:00.000Z',
    actor: 'carla@team.local',
  },
  {
    id: '0f0a1d2c-4a6b-7c0c-1e0f-6c0c0b2a3b4a',
    flagKey: 'beta_navigation',
    type: 'disabled',
    at: '2026-04-11T08:00:00.000Z',
    actor: 'dev@team.local',
  },
  {
    id: '0a0b0e3d-5b0c-8d0d-2f0a-7d0d0c1b2a3a',
    flagKey: 'checkout_v2',
    type: 'rollout_changed',
    meta: { from: 25, to: 50 },
    at: '2026-04-09T16:00:00.000Z',
    actor: 'ana@team.local',
  },
]

const flags = z.array(flagSchema).parse(seedFlagsRaw)
const seedAudit = z.array(auditEventSchema).parse(seedAuditRaw)

function sortAuditNewestFirst(events: AuditEvent[]) {
  return [...events].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  )
}

/**
 * Validated "remote" flags. Loaded once at boot.
 */
export function getSeedFlags(): Flag[] {
  return flags
}

/**
 * Seeded history so first visit is not empty. Resets on full reload
 * (only local overrides are persisted).
 */
export function getSeedAuditLog(): AuditEvent[] {
  return sortAuditNewestFirst(seedAudit)
}
