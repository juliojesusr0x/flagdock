import { useMemo } from 'react'
import { SourceBadge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Toggle } from '../../components/Toggle'
import { formatDateTime, formatRelative } from '../../lib/formatDate'
import { evaluateFlag } from '../../lib/evaluateFlag'
import type { AuditEvent } from './flagTypes'
import { useFlagStore } from './flagStore'

function eventLabel(e: AuditEvent): string {
  switch (e.type) {
    case 'created':
      return 'Flag created'
    case 'enabled':
      return 'Flag enabled'
    case 'disabled':
      return 'Flag disabled'
    case 'rollout_changed':
      return 'Rollout changed'
    case 'override_applied':
      return 'Local override applied'
    case 'override_removed':
      return 'Override removed'
    default:
      return e.type
  }
}

export function FlagDetails() {
  const selectedKey = useFlagStore((s) => s.selectedFlagKey)
  const flag = useFlagStore((s) =>
    s.flags.find((f) => f.key === selectedKey) ?? null,
  )
  const overrides = useFlagStore((s) => s.overrides)
  const auditLog = useFlagStore((s) => s.auditLog)
  const toggleFlag = useFlagStore((s) => s.toggleFlag)
  const setRollout = useFlagStore((s) => s.setRollout)
  const applyOverride = useFlagStore((s) => s.applyOverride)
  const removeOverride = useFlagStore((s) => s.removeOverride)

  const ovr = selectedKey ? overrides[selectedKey] : undefined
  const { value, source } = flag
    ? evaluateFlag(flag, ovr)
    : { value: false, source: 'remote' as const }

  const recent = useMemo(() => {
    if (!selectedKey) return []
    return auditLog
      .filter((a) => a.flagKey === selectedKey)
      .slice(0, 5)
  }, [auditLog, selectedKey])

  if (!flag || !selectedKey) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-sm text-slate-500">
        Select a flag to see details and history for this key.
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-slate-800 p-4">
        <h2 className="font-mono text-lg text-slate-100">{flag.key}</h2>
        <p className="mt-1 text-sm text-slate-400">{flag.description}</p>
        <p className="mt-2 text-xs text-slate-500">
          owner <span className="text-slate-400">{flag.owner}</span>
        </p>
        <p className="text-xs text-slate-500">
          last updated {formatDateTime(flag.updatedAt)}
        </p>
      </div>

      <div className="space-y-4 overflow-y-auto p-4 text-sm">
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Current value
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={
                value
                  ? 'text-emerald-400 font-medium'
                  : 'text-slate-500 font-medium'
              }
            >
              {value ? 'On' : 'Off'}
            </span>
            <SourceBadge source={source} />
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Remote default
          </h3>
          <p className="mt-1 text-slate-300">
            {flag.enabled ? 'Enabled' : 'Disabled'}
          </p>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Local override
          </h3>
          {ovr ? (
            <p className="mt-1 text-slate-300">
              {ovr.value ? 'On' : 'Off'} (set {formatRelative(ovr.setAt)})
            </p>
          ) : (
            <p className="mt-1 text-slate-500">No override on this machine.</p>
          )}
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Environment
          </h3>
          <p className="mt-1 capitalize text-slate-300">{flag.environment}</p>
        </section>

        <section>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Enable flag (remote)
            </h3>
            <Toggle
              id={`flag-${flag.key}`}
              checked={flag.enabled}
              onChange={() => toggleFlag(flag.key)}
              aria-label="Toggle flag enabled (remote default)"
            />
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Rollout: {flag.rolloutPercentage}%
          </h3>
          <input
            type="range"
            min={0}
            max={100}
            value={flag.rolloutPercentage}
            onChange={(e) =>
              setRollout(flag.key, Number(e.target.value))
            }
            className="mt-2 w-full accent-slate-300"
            aria-label="Rollout percentage"
          />
          <p className="mt-1 text-xs text-slate-600">
            Shown in UI; this demo does not hash users for percentage rollout.
          </p>
        </section>

        <section className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => applyOverride(flag.key, true)}
          >
            Override: on
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => applyOverride(flag.key, false)}
          >
            Override: off
          </Button>
          {ovr && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => removeOverride(flag.key)}
            >
              Remove override
            </Button>
          )}
        </section>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Recent events (this key)
          </h3>
          {recent.length === 0 ? (
            <p className="mt-1 text-slate-500">No events yet.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {recent.map((e) => (
                <li
                  key={e.id}
                  className="rounded border border-slate-800 bg-slate-900/50 px-2 py-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 text-slate-300">
                    <span>{eventLabel(e)}</span>
                    <span className="shrink-0 text-slate-500">
                      {formatRelative(e.at)}
                    </span>
                  </div>
                  {e.meta && e.type === 'rollout_changed' && (
                    <p className="mt-0.5 text-slate-500">
                      {String(e.meta.from)}% → {String(e.meta.to)}%
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
