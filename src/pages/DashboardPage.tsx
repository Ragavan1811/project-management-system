import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts'
import { fetchOverviewStats, type OverviewStats } from '../api/stats'
import { getCurrentUser } from '../api/client'
import { AppShell } from '../components/AppShell'

const chartColors = ['#6366f1', '#8b5cf6', '#22c55e', '#3b82f6', '#f59e0b', '#ec4899']

export function DashboardPage() {
  const user = getCurrentUser()
  const isManager = user?.role === 'manager'
  const [data, setData] = useState<OverviewStats | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchOverviewStats()
      .then((d) => {
        if (!cancelled) setData(d)
      })
      .catch((e) => {
        if (!cancelled) setErr(e instanceof Error ? e.message : 'Failed to load')
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!user) return <Navigate to="/login" replace />

  const barData =
    data?.projects.map((p) => ({
      name: p.name.length > 14 ? `${p.name.slice(0, 12)}…` : p.name,
      fullName: p.name,
      completion: p.completionPct,
      color: p.color,
    })) ?? []

  const pieData = data
    ? [
        { name: 'Done', value: data.overall.done, fill: '#22c55e' },
        { name: 'In progress', value: data.overall.inProgress, fill: '#f59e0b' },
        { name: 'To do', value: data.overall.todo, fill: '#3b82f6' },
      ].filter((x) => x.value > 0)
    : []

  const projectStacks = data?.projectStacks ?? []
  const weeklyTrend = data?.weeklyCompletionTrend ?? []
  const priority = data?.priorityBreakdown

  return (
    <AppShell>
      <main className="shell shell--dash">
        <motion.section
          className="pageHero"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="pageHero__badge">{isManager ? 'Manager insights' : 'Analytics'}</span>
          <h1 className="pageTitle">Project completion</h1>
          <p className="pageHero__lead muted">
            {isManager
              ? 'Live MongoDB metrics — workload, risk, and trends across projects.'
              : 'Live metrics from MongoDB — per-project progress and workload mix.'}
          </p>
        </motion.section>

        {err ? <div className="alert alert--error">{err}</div> : null}

        <div className="dashGrid">
          <motion.div
            className="card card--elevated dashCard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.4 }}
          >
            <div className="card__header">
              <div>
                <h2 className="card__title">Completion by project</h2>
                <p className="muted card__subtitle">% of tasks marked done</p>
              </div>
            </div>
            <div className="dashChart" style={{ height: 320 }}>
              {!data ? (
                <p className="muted empty">Loading chart…</p>
              ) : barData.length === 0 ? (
                <p className="muted empty">No projects yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 16, right: 16, left: 0, bottom: 8 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} unit="%" />
                    <Tooltip
                      cursor={{ fill: 'var(--accent-bg)' }}
                      content={({ active, payload }) =>
                        active && payload?.[0] ? (
                          <div className="chartTooltip">
                            <strong>{(payload[0].payload as { fullName: string }).fullName}</strong>
                            <div>{payload[0].value}% complete</div>
                          </div>
                        ) : null
                      }
                    />
                    <Bar dataKey="completion" radius={[8, 8, 0, 0]} animationDuration={900}>
                      {barData.map((entry, idx) => (
                        <Cell key={entry.name} fill={entry.color || chartColors[idx % chartColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>

          <motion.div
            className="card card--elevated dashCard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
          >
            <div className="card__header">
              <div>
                <h2 className="card__title">Status mix</h2>
                <p className="muted card__subtitle">All tasks across projects</p>
              </div>
            </div>
            <div className="dashChart" style={{ height: 320 }}>
              {!data ? (
                <p className="muted empty">Loading…</p>
              ) : pieData.length === 0 ? (
                <p className="muted empty">No tasks yet. Add some on the board.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={68}
                      outerRadius={100}
                      paddingAngle={3}
                      animationDuration={1000}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            {data ? (
              <div className="dashKpi">
                <div className="dashKpi__item">
                  <span className="muted small">Overall</span>
                  <strong className="dashKpi__val">{data.overall.completionPct}%</strong>
                </div>
                <div className="dashKpi__item">
                  <span className="muted small">Total tasks</span>
                  <strong className="dashKpi__val">{data.overall.total}</strong>
                </div>
              </div>
            ) : null}
          </motion.div>
        </div>

        {isManager && data ? (
          <>
            <motion.div
              className="managerKpiRow"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              <div className="card card--elevated managerKpi">
                <span className="muted small">Overdue (not done)</span>
                <strong className="managerKpi__val managerKpi__val--warn">{data.overdue}</strong>
              </div>
              <div className="card card--elevated managerKpi">
                <span className="muted small">Completed (7 days)</span>
                <strong className="managerKpi__val managerKpi__val--ok">{data.recentDoneWeek}</strong>
              </div>
              {priority ? (
                <>
                  <div className="card card--elevated managerKpi">
                    <span className="muted small">Priority · High</span>
                    <strong className="managerKpi__val">{priority.high}</strong>
                  </div>
                  <div className="card card--elevated managerKpi">
                    <span className="muted small">Priority · Med</span>
                    <strong className="managerKpi__val">{priority.medium}</strong>
                  </div>
                  <div className="card card--elevated managerKpi">
                    <span className="muted small">Priority · Low</span>
                    <strong className="managerKpi__val">{priority.low}</strong>
                  </div>
                </>
              ) : null}
            </motion.div>

            <div className="dashGrid dashGrid--wide">
              <motion.div
                className="card card--elevated dashCard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
              >
                <div className="card__header">
                  <div>
                    <h2 className="card__title">Workload by project</h2>
                    <p className="muted card__subtitle">Stacked counts — to do, in progress, done</p>
                  </div>
                </div>
                <div className="dashChart" style={{ height: 340 }}>
                  {projectStacks.length === 0 ? (
                    <p className="muted empty">No project data.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={projectStacks} margin={{ top: 16, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          cursor={{ fill: 'var(--accent-bg)' }}
                          content={({ active, payload }) =>
                            active && payload?.length ? (
                              <div className="chartTooltip">
                                <strong>{(payload[0].payload as { fullName: string }).fullName}</strong>
                                {payload.map((p) => (
                                  <div key={String(p.dataKey)}>
                                    {p.name}: {p.value}
                                  </div>
                                ))}
                              </div>
                            ) : null
                          }
                        />
                        <Legend />
                        <Bar dataKey="todo" name="To do" stackId="s" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                        <Bar dataKey="inProgress" name="In progress" stackId="s" fill="#f59e0b" />
                        <Bar dataKey="done" name="Done" stackId="s" fill="#22c55e" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </motion.div>

              <motion.div
                className="card card--elevated dashCard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <div className="card__header">
                  <div>
                    <h2 className="card__title">Completion trend</h2>
                    <p className="muted card__subtitle">Tasks marked done per day (last 7 days)</p>
                  </div>
                </div>
                <div className="dashChart" style={{ height: 340 }}>
                  {weeklyTrend.length === 0 ? (
                    <p className="muted empty">No trend data.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weeklyTrend} margin={{ top: 16, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} />
                        <Tooltip
                          content={({ active, payload }) =>
                            active && payload?.[0] ? (
                              <div className="chartTooltip">
                                <div>{String(payload[0].payload.date)}</div>
                                <strong>{payload[0].value} done</strong>
                              </div>
                            ) : null
                          }
                        />
                        <Line
                          type="monotone"
                          dataKey="count"
                          name="Completed"
                          stroke="#6366f1"
                          strokeWidth={3}
                          dot={{ r: 4, fill: '#8b5cf6' }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </motion.div>
            </div>
          </>
        ) : null}
      </main>
    </AppShell>
  )
}
