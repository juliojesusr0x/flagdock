export type Environment = 'development' | 'staging' | 'production'

export interface Flag {
  key: string
  description: string
  enabled: boolean
  environment: Environment
  rolloutPercentage: number
  owner: string
  updatedAt: string
}

export interface LocalOverride {
  value: boolean
  setAt: string
}

export type AuditEventType =
  | 'created'
  | 'enabled'
  | 'disabled'
  | 'rollout_changed'
  | 'override_applied'
  | 'override_removed'

export interface AuditEvent {
  id: string
  flagKey: string
  type: AuditEventType
  meta?: Record<string, string | number | boolean>
  at: string
  actor: string
}

export type AppTab = 'flags' | 'audit' | 'demo'




