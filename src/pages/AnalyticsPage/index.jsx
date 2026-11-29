import { Link } from 'react-router'
import { useGetOverviewQuery } from '@/entities/analytics/api'
import styles from './AnalyticsPage.module.scss'

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

const parseDay = value => {
	const [year, month, day] = value.split('-').map(Number)
	return new Date(year, month - 1, day)
}
const weekday = value =>
	parseDay(value).toLocaleDateString('en-US', { weekday: 'short' })
const fullDate = value =>
	parseDay(value).toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
	})

function range(start, end) {
	const from = parseDay(start)
	const to = parseDay(end)
	const sameYear = from.getFullYear() === to.getFullYear()
	const format = sameYear
		? { month: 'short', day: 'numeric' }
		: { month: 'short', day: 'numeric', year: 'numeric' }

	return `${from.toLocaleDateString('en-US', format)} – ${to.toLocaleDateString('en-US', {
		...format,
		year: 'numeric',
	})}`
}

function duration(minutes) {
	if (minutes == null) return '—'
	if (minutes < 60) return `${minutes} min`
	const hours = Math.floor(minutes / 60)
	const rest = minutes % 60
	return `${hours} h${rest ? ` ${rest} min` : ''}`
}

const categoryColors = {
	Blue: '#3b82f6',
	Green: '#22c55e',
	Orange: '#f97316',
	Purple: '#8b5cf6',
	Red: '#ef4444',
	Yellow: '#eab308',
	Pink: '#ec4899',
	Teal: '#14b8a6',
	Gray: '#6b7280',
}

function categoryColor(value) {
	if (/^#[0-9a-f]{6}$/i.test(value ?? '')) return value
	return categoryColors[value] ?? '#6b7280'
}

function Metric({ icon, label, value, hint, danger = false }) {
	return (
		<article className={`${styles.metric} ${danger ? styles.danger : ''}`}>
			<header>
				<i className={`--icon-${icon}`} aria-hidden="true" />
				{label}
			</header>
			<strong>{value}</strong>
			<small>{hint}</small>
		</article>
	)
}

function CompletionChart({ days }) {
	const max = Math.max(1, ...days.map(day => day.completed))
	const empty = days.every(day => day.completed === 0)

	return (
		<section className={styles.panel} aria-labelledby="completion-title">
			<header>
				<h2 id="completion-title">Task completion</h2>
				<span>Last 7 days</span>
			</header>
			<div className={styles.plot}>
				<div className={styles.gridlines} aria-hidden="true">
					{Array.from({ length: 4 }, (_, index) => (
						<i key={index} />
					))}
				</div>
				<div className={styles.columns}>
					{days.map(day => (
						<div key={day.date} className={styles.column}>
							<div
								className={styles.barSlot}
								tabIndex={0}
								role="img"
								aria-label={`${fullDate(day.date)}: ${day.completed} ${
									day.completed === 1 ? 'task' : 'tasks'
								} completed`}
							>
								{day.completed > 0 && (
									<div
										className={styles.bar}
										style={{
											height: `${Math.max(8, (day.completed / max) * 100)}%`,
										}}
									>
										<span className={styles.tooltip}>
											{fullDate(day.date)}
											<br />
											{day.completed} {day.completed === 1 ? 'task' : 'tasks'} completed
										</span>
									</div>
								)}
							</div>
							<span>{weekday(day.date)}</span>
						</div>
					))}
				</div>
			</div>
			{empty && (
				<p className={styles.empty}>
					No tasks were completed in the last 7 days. Finish a task to start the
					chart.
				</p>
			)}
		</section>
	)
}

function LoadChart({ days }) {
	const capacity = days.reduce((sum, day) => sum + day.capacityMinutes, 0)
	const busy = days.reduce((sum, day) => sum + day.busyMinutes, 0)
	const average = capacity > 0 ? Math.round((busy / capacity) * 100) : null

	return (
		<section className={styles.panel} aria-labelledby="load-title">
			<header>
				<h2 id="load-title">Daily load</h2>
				<span>{average == null ? 'No working time' : `avg ${average}%`}</span>
			</header>
			<div className={styles.loadPlot}>
				{days.map(day => {
					const hasCapacity = day.capacityMinutes > 0
					const height = hasCapacity ? Math.max(day.loadPercent, 4) : 0
					const warning = day.unscheduledTasks > 0

					return (
						<Link
							key={day.date}
							to={`/planner?date=${day.date}`}
							className={styles.loadColumn}
							aria-label={`${fullDate(day.date)}: ${
								hasCapacity ? `${day.loadPercent}% planned` : 'no working time'
							}. Open in Planner.`}
						>
							<div className={styles.loadSlot}>
								{hasCapacity && (
									<div
										className={`${styles.loadBar} ${warning ? styles.warning : ''}`}
										style={{ height: `${height}%` }}
									>
										<span className={styles.tooltip}>
											{fullDate(day.date)}
											<br />
											{day.loadPercent}% planned · {duration(day.busyMinutes)} busy ·{' '}
											{duration(day.freeMinutes)} free
											{day.isToday && <><br />Remaining working time today</>}
											{warning && (
												<>
													<br />
													{day.unscheduledTasks}{' '}
													{day.unscheduledTasks === 1 ? 'task' : 'tasks'} could not fit
												</>
											)}
										</span>
									</div>
								)}
							</div>
							<span>{day.isToday ? 'Today' : weekday(day.date)}</span>
						</Link>
					)
				})}
			</div>
			<p className={styles.caption}>
				Click a day to open it in Planner. Today reflects the remaining working
				time.
			</p>
		</section>
	)
}

function Categories({ items }) {
	return (
		<section className={styles.panel} aria-labelledby="categories-title">
			<header>
				<h2 id="categories-title">By category</h2>
				<span>Last 7 days</span>
			</header>
			{items.length === 0 ? (
				<p className={styles.empty}>
					Complete a task to see how finished work is distributed by category.
				</p>
			) : (
				<>
					<div className={styles.stack} aria-hidden="true">
						{items.map(item => (
							<i
								key={item.name}
								style={{
									width: `${item.percent}%`,
									background: categoryColor(item.color),
								}}
							/>
						))}
					</div>
					<ul className={styles.legend}>
						{items.map(item => (
							<li key={item.name} title={`${item.count} completed tasks`}>
								<span>
									<i
										style={{ background: categoryColor(item.color) }}
										aria-hidden="true"
									/>
									{item.name}
								</span>
								<b>{item.percent}%</b>
							</li>
						))}
					</ul>
				</>
			)}
		</section>
	)
}

function Loading() {
	return (
		<div className={styles.loading} role="status" aria-label="Loading analytics">
			<div className={styles.metrics}>
				{Array.from({ length: 4 }, (_, index) => (
					<div key={index} className={styles.metricSkeleton} aria-hidden="true">
						<i />
						<i />
						<i />
					</div>
				))}
			</div>
			<div className={styles.grid}>
				<div className={`${styles.panel} ${styles.panelSkeleton}`} aria-hidden="true">
					<i />
					<i />
				</div>
				<div className={styles.side}>
					<div className={`${styles.panel} ${styles.panelSkeleton}`} aria-hidden="true">
						<i />
						<i />
					</div>
					<div className={`${styles.panel} ${styles.panelSkeleton}`} aria-hidden="true">
						<i />
						<i />
					</div>
				</div>
			</div>
		</div>
	)
}

export default function AnalyticsPage() {
	const { data, isLoading, isError, refetch, isFetching } =
		useGetOverviewQuery(timeZone)

	if (isLoading) return <div className={styles.page}><Loading /></div>

	if (isError || !data) {
		return (
			<div className={styles.page}>
				<header className={styles.head}>
					<h1>Analytics</h1>
				</header>
				<div className={styles.error} role="alert">
					<p>Analytics could not be loaded.</p>
					<button type="button" onClick={refetch}>
						Try again
					</button>
				</div>
			</div>
		)
	}

	const { period, summary, completionByDay, upcomingLoad, categories } = data
	const completionRate =
		summary.completionRate == null ? '—' : `${Math.round(summary.completionRate)}%`

	return (
		<div className={styles.page} aria-busy={isFetching}>
			<header className={styles.head}>
				<div className={styles.title}>
					<h1>Analytics</h1>
					<span>Last 7 days</span>
				</div>
				<p>
					{range(period.start, period.end)}
					<span aria-hidden="true"> · </span>
					Planned load {range(period.forecastStart, period.forecastEnd)}
				</p>
			</header>

			<section className={styles.metrics} aria-label="Summary">
				<Metric
					icon="check"
					label="Completed"
					value={completionRate}
					hint={
						summary.createdTasks === 0
							? 'No tasks were created this week'
							: `${summary.completedCreatedTasks} of ${summary.createdTasks} tasks created this week are done`
					}
				/>
				<Metric
					icon="list-checks"
					label="Tasks completed"
					value={summary.completedTasks}
					hint="Tasks finished during the last 7 days"
				/>
				<Metric
					icon="timer"
					label="Avg task time"
					value={duration(summary.averageEstimatedMinutes)}
					hint={
						summary.completedTasks === 0
							? 'No tasks completed this week'
							: `Based on ${summary.completedWithEstimate} of ${summary.completedTasks} completed tasks`
					}
				/>
				<Metric
					icon="alert"
					label="Overdue"
					value={summary.overdueTasks}
					hint="Open tasks past their deadline"
					danger={summary.overdueTasks > 0}
				/>
			</section>

			<div className={styles.grid}>
				<CompletionChart days={completionByDay} />
				<div className={styles.side}>
					<LoadChart days={upcomingLoad} />
					<Categories items={categories} />
				</div>
			</div>
		</div>
	)
}
