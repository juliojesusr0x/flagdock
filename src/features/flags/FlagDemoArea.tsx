import clsx from 'clsx'
import { evaluateFlag } from '../../lib/evaluateFlag'
import { useFlagStore } from './flagStore'

const DEMO_KEYS = [
  'new_dashboard',
  'realtime_reports',
  'ai_summary',
  'beta_navigation',
] as const

export function FlagDemoArea() {
  const flags = useFlagStore((s) => s.flags)
  const overrides = useFlagStore((s) => s.overrides)

  return (
    <div className="p-4">
      <h2 className="text-sm font-medium text-slate-300">Demo</h2>
      <p className="mt-0.5 max-w-2xl text-xs text-slate-500">
        A fake product screen. Toggle or override the flags on the &quot;Flags&quot; tab and watch this area update — no deploy.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {DEMO_KEYS.map((key) => {
          const flag = flags.find((f) => f.key === key)
          if (!flag) return null
          const { value, source } = evaluateFlag(flag, overrides[key])
          return (
            <article
              key={key}
              className="rounded-lg border border-slate-800 bg-slate-900/40 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs text-slate-500">{key}</h3>
                <span
                  className={clsx(
                    'text-[10px] uppercase',
                    value ? 'text-emerald-500' : 'text-slate-600',
                  )}
                >
                  {value ? 'active' : 'inactive'}
                </span>
              </div>
              <div className="mt-2 min-h-[5rem] rounded border border-slate-800/80 bg-slate-950/50 p-2">
                {key === 'new_dashboard' && (
                  <div className="space-y-1">
                    {value ? (
                      <>
                        <p className="text-sm font-medium text-slate-100">New dashboard</p>
                        <p className="text-xs text-slate-500">
                          Cards layout, faster filters (mocked).
                        </p>
                        <div className="mt-2 h-2 w-full rounded bg-emerald-900/50" />
                        <div className="h-2 w-4/5 rounded bg-slate-800" />
                      </>
                    ) : (
                      <p className="text-xs text-slate-600">Classic dashboard (default).</p>
                    )}
                  </div>
                )}
                {key === 'realtime_reports' && (
                  <p className="text-xs text-slate-400">
                    {value
                      ? 'Live pulse: 12s ago · streaming series on.'
                      : 'Static snapshot · refresh manually.'}
                  </p>
                )}
                {key === 'ai_summary' && value && (
                  <p className="text-xs text-slate-300">
                    <span className="text-sky-400">AI summary: </span>
                    This week sign-ups were steady; checkout drop-off in step 2 (demo text).
                  </p>
                )}
                {key === 'ai_summary' && !value && (
                  <p className="text-xs text-slate-600">No AI block when flag is off.</p>
                )}
                {key === 'beta_navigation' && (
                  <div className="flex gap-1 text-[10px] text-slate-500">
                    <span>Home</span>
                    {value && (
                      <>
                        <span className="text-slate-600">|</span>
                        <span className="text-amber-400/90">Labs</span>
                        <span className="text-slate-600">|</span>
                        <span className="text-amber-400/90">Ship room</span>
                      </>
                    )}
                    {!value && <span className="text-slate-600">| · · ·</span>}
                  </div>
                )}
              </div>
              {source === 'override' && (
                <p className="mt-1.5 text-[10px] text-amber-500/90">
                  Using local override (not remote default)
                </p>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
