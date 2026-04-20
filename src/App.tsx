import { useState } from 'react'
import clsx from 'clsx'
import { FlagAuditLog } from './features/flags/FlagAuditLog'
import { FlagDetails } from './features/flags/FlagDetails'
import { FlagDemoArea } from './features/flags/FlagDemoArea'
import { FlagList } from './features/flags/FlagList'
import type { AppTab, Environment } from './features/flags/flagTypes'
import { useFlagStore } from './features/flags/flagStore'

const envs: Environment[] = ['development', 'staging', 'production']
const tabIds: { id: AppTab; label: string }[] = [
  { id: 'flags', label: 'Flags' },
  { id: 'audit', label: 'Audit' },
  { id: 'demo', label: 'Demo' },
]

export default function App() {
  const [tab, setTab] = useState<AppTab>('flags')
  const currentEnv = useFlagStore((s) => s.currentEnvironment)
  const setEnv = useFlagStore((s) => s.setEnvironment)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="shrink-0 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-100">
              FlagDock
            </h1>
            <p className="text-xs text-slate-500">Feature flags for release workflow</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Environment</span>
              <div className="flex rounded-md border border-slate-700 p-0.5" role="group" aria-label="Target environment">
                {envs.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setEnv(e)}
                    className={clsx(
                      'rounded px-2 py-1 capitalize',
                      e === currentEnv
                        ? 'bg-slate-200 text-slate-900'
                        : 'text-slate-400 hover:text-slate-200',
                    )}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-slate-600">|</span>
            <span className="text-slate-500">signed in as <span className="text-slate-300">you@local</span></span>
          </div>
        </div>
        <div className="border-t border-slate-800/80">
          <nav className="mx-auto flex max-w-6xl gap-1 px-2" aria-label="Main">
            {tabIds.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={clsx(
                  'border-b-2 px-3 py-2 text-sm font-medium',
                  tab === t.id
                    ? 'border-slate-200 text-slate-100'
                    : 'border-transparent text-slate-500 hover:text-slate-300',
                )}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full min-h-0 max-w-6xl flex-1 flex-col">
        {tab === 'flags' && (
          <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-slate-800 border-b border-slate-800 md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="min-h-[240px] md:min-h-[calc(100vh-8.5rem)]">
              <FlagList />
            </div>
            <div className="min-h-[320px] md:min-h-[calc(100vh-8.5rem)]">
              <FlagDetails />
            </div>
          </div>
        )}
        {tab === 'audit' && <FlagAuditLog />}
        {tab === 'demo' && <FlagDemoArea />}
      </main>
    </div>
  )
}
