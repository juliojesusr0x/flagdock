import { useMemo } from 'react'
import clsx from 'clsx'
import { Badge, EnvironmentBadge } from '../../components/Badge'
import { evaluateFlag } from '../../lib/evaluateFlag'
import { formatDateTime } from '../../lib/formatDate'
import { useFlagStore } from './flagStore'

export function FlagList() {
  const flags = useFlagStore((s) => s.flags)
  const env = useFlagStore((s) => s.currentEnvironment)
  const selected = useFlagStore((s) => s.selectedFlagKey)
  const select = useFlagStore((s) => s.selectFlag)
  const overrides = useFlagStore((s) => s.overrides)

  const visible = useMemo(
    () => flags.filter((f) => f.environment === env),
    [flags, env],
  )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-slate-800 px-3 py-2.5 text-xs text-slate-500">
        {visible.length} flag{visible.length === 1 ? '' : 's'} in <span className="text-slate-300">{env}</span>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto" role="list">
        {visible.length === 0 && (
          <li className="px-3 py-6 text-sm text-slate-500">No flags for this environment.</li>
        )}
        {visible.map((flag) => {
          const { value, source } = evaluateFlag(flag, overrides[flag.key])
          const active = selected === flag.key
          return (
            <li key={flag.key} role="listitem">
              <button
                type="button"
                onClick={() => select(flag.key)}
                className={clsx(
                  'flex w-full flex-col items-start gap-1 border-b border-slate-800/80 px-3 py-2.5 text-left transition hover:bg-slate-900/60',
                  active && 'bg-slate-900',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-sm text-slate-100">
                    {flag.key}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {source === 'override' && (
                      <Badge tone="warning">override</Badge>
                    )}
                    <span
                      className={clsx(
                        'text-xs font-medium',
                        value ? 'text-emerald-400' : 'text-slate-500',
                      )}
                    >
                      {value ? 'on' : 'off'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <EnvironmentBadge env={flag.environment} />
                  <span>rollout {flag.rolloutPercentage}%</span>
                  <span className="truncate" title={flag.owner}>
                    {flag.owner}
                  </span>
                </div>
                <p className="line-clamp-2 text-left text-xs text-slate-500">
                  {flag.description}
                </p>
                <p className="text-[11px] text-slate-600">
                  updated {formatDateTime(flag.updatedAt)}
                </p>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
