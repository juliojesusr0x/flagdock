import { useMemo } from 'react'
import { formatRelative } from '../../lib/formatDate'
import type { AuditEvent } from './flagTypes'
import { useFlagStore } from './flagStore'

function line(e: AuditEvent): string {
  switch (e.type) {
    case 'created':
      return 'created'
    case 'enabled':
      return 'enabled'
    case 'disabled':
      return 'disabled'
    case 'rollout_changed': {
      const from = e.meta?.from
      const to = e.meta?.to
      if (from !== undefined && to !== undefined) {
        return `rollout ${from}% → ${to}%`
      }
      return 'rollout changed'
    }
    case 'override_applied':
      return 'local override applied'
    case 'override_removed':
      return 'override removed'
    default:
      return e.type
  }
}

export function FlagAuditLog() {
  const auditLog = useFlagStore((s) => s.auditLog)
  const sorted = useMemo(
    () => [...auditLog].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()),
    [auditLog],
  )

  return (
    <div className="p-4">
      <h2 className="text-sm font-medium text-slate-300">Audit log</h2>
      <p className="mt-0.5 text-xs text-slate-500">
        Session events. Full reload still pulls flags from the mock &quot;remote&quot; set.
      </p>
      <ul className="mt-4 divide-y divide-slate-800 border border-slate-800 rounded-lg">
        {sorted.length === 0 && (
          <li className="p-3 text-sm text-slate-500">No events.</li>
        )}
        {sorted.map((e) => (
          <li
            key={e.id}
            className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2.5 text-sm"
          >
            <div className="min-w-0">
              <span className="font-mono text-slate-200">{e.flagKey}</span>
              <span className="text-slate-500"> — {line(e)}</span>
            </div>
            <div className="shrink-0 text-right text-xs text-slate-500">
              {formatRelative(e.at)}
            </div>
            <div className="w-full text-[11px] text-slate-600">
              {e.actor}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
