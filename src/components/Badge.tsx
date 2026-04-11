import clsx from 'clsx'
import type { Environment } from '../features/flags/flagTypes'
import type { FlagSource } from '../lib/evaluateFlag'

type BadgeTone = 'default' | 'success' | 'warning' | 'muted' | 'info'

const tones: Record<BadgeTone, string> = {
  default: 'bg-slate-800 text-slate-200 border-slate-600',
  success: 'bg-emerald-950/80 text-emerald-200 border-emerald-800',
  warning: 'bg-amber-950/80 text-amber-200 border-amber-800',
  muted: 'bg-slate-900 text-slate-500 border-slate-800',
  info: 'bg-sky-950/80 text-sky-200 border-sky-800',
}

type BadgeProps = {
  children: React.ReactNode
  className?: string
  tone?: BadgeTone
}

export function Badge({ children, className, tone = 'default' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

const envTones: Record<Environment, BadgeTone> = {
  development: 'info',
  staging: 'warning',
  production: 'success',
}

export function EnvironmentBadge({ env }: { env: Environment }) {
  return <Badge tone={envTones[env]}>{env}</Badge>
}

const sourceTones: Record<FlagSource, BadgeTone> = {
  override: 'warning',
  remote: 'muted',
}

export function SourceBadge({ source }: { source: FlagSource }) {
  return (
    <Badge tone={sourceTones[source]}>
      {source === 'override' ? 'local override' : 'remote / default'}
    </Badge>
  )
}
