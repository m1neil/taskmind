import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import Select from '../Select'
import s from './SchedulePicker.module.scss'

const pad = n => String(n).padStart(2, '0')
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const padded = length =>
	Array.from({ length }, (_, i) => ({ value: i, label: pad(i) }))
const minutes = padded(60)
const maxHours = 24
const hoursOptions = padded(maxHours + 1)
const WIDTH = 274
const GAP = 6
const EDGE = 8

const config = {
	date: { label: 'Deadline', icon: '--icon-calendar' },
	duration: { label: 'Estimated duration', icon: '--icon-clock' },
	time: { label: 'Time', icon: '--icon-clock' },
}

export default function SchedulePicker({ mode = 'date', label = config[mode].label, value, onChange, clearable = true, markedDates, triggerText }) {
	const root = useRef(null)
	const trigger = useRef(null)
	const popup = useRef(null)
	const [open, setOpen] = useState(false)
	const [position, setPosition] = useState({
		left: 0,
		top: 0,
		width: WIDTH,
	})
	const [month, setMonth] = useState(new Date())
	const { icon } = config[mode]
	const now = new Date()
	const date = mode === 'date' && value ? new Date(`${value}T00:00`) : now
	const total = Number(value) || 0
	const timeMode = mode === 'time'
	const selectedHour = timeMode ? Number(value.slice(0, 2)) : Math.floor(total / 60)
	const selectedMinute = timeMode ? Number(value.slice(3, 5)) : total % 60
	const display =
		mode === 'date'
			? value
				? date.toLocaleDateString('en-US', {
						month: 'short',
						day: 'numeric',
						year: 'numeric',
					})
				: label
			: timeMode ? value : total
					? `${selectedHour ? `${selectedHour}h ` : ''}${
							selectedMinute || !selectedHour ? `${selectedMinute}m` : ''
						}`.trim()
					: label
	const place = useCallback(() => {
		if (!trigger.current) return
		const box = trigger.current.getBoundingClientRect()
		const height = popup.current?.offsetHeight ?? (mode === 'date' ? 340 : 180)
		const width = Math.min(WIDTH, window.innerWidth - EDGE * 2)
		const left = Math.max(
			EDGE,
			Math.min(box.left, window.innerWidth - width - EDGE),
		)
		const below = box.bottom + GAP
		const above = box.top - height - GAP
		const top =
			below + height <= window.innerHeight - EDGE
				? below
				: above >= EDGE
					? above
					: Math.max(
							EDGE,
							Math.min(below, window.innerHeight - height - EDGE),
						)
		setPosition({ left, top, width })
	}, [mode])
	useLayoutEffect(() => {
		if (!open) return
		place()
		const keepInView = () => place()
		const outside = event => {
			if (!root.current?.contains(event.target)) setOpen(false)
		}
		window.addEventListener('resize', keepInView)
		window.addEventListener('scroll', keepInView, true)
		window.addEventListener('pointerdown', outside)
		return () => {
			window.removeEventListener('resize', keepInView)
			window.removeEventListener('scroll', keepInView, true)
			window.removeEventListener('pointerdown', outside)
		}
	}, [open, mode, place])
	function close() {
		setOpen(false)
		trigger.current?.focus()
	}
	function setTime(h, m) {
		onChange(timeMode ? `${pad(h)}:${pad(m)}` : Math.min(h * 60 + m, maxHours * 60) || '')
	}
	const first = new Date(month.getFullYear(), month.getMonth(), 1)
	const offset = (first.getDay() + 6) % 7
	const length = new Date(
		month.getFullYear(),
		month.getMonth() + 1,
		0,
	).getDate()
	return (
		<div
			ref={root}
			className={s.picker}
			onKeyDown={e => {
				if (open && e.key === 'Escape') {
					e.preventDefault()
					e.stopPropagation()
					close()
				}
			}}
		>
			<button
				ref={trigger}
				type="button"
				className={s.trigger}
				aria-label={`${label}: ${display}`}
				aria-expanded={open}
				onClick={() => {
					setMonth(date)
					setOpen(!open)
				}}
			>
				<i className={icon} />
				{triggerText ?? display}
			</button>
			{open && (
				<section
					ref={popup}
					className={s.popup}
					style={{
						left: position.left,
						top: position.top,
						width: position.width,
					}}
					aria-label={label}
					onPointerDown={e => e.stopPropagation()}
				>
					{mode === 'date' && (
						<>
							<div className={s.heading}>
								<button
									type="button"
									aria-label="Previous month"
									onClick={() =>
										setMonth(
											new Date(first.getFullYear(), first.getMonth() - 1, 1),
										)
									}
								>
									‹
								</button>
								<b aria-live="polite">
									{month.toLocaleDateString('en-US', {
										month: 'long',
										year: 'numeric',
									})}
								</b>
								<button
									type="button"
									aria-label="Next month"
									onClick={() =>
										setMonth(
											new Date(first.getFullYear(), first.getMonth() + 1, 1),
										)
									}
								>
									›
								</button>
							</div>
							<div className={s.days}>
								{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(day => (
									<small key={day}>{day}</small>
								))}
								{Array.from({ length }, (_, i) => {
									const day = key(
										new Date(first.getFullYear(), first.getMonth(), i + 1),
									)
									return (
										<button
											key={day}
											type="button"
											style={!i ? { gridColumnStart: offset + 1 } : undefined}
											aria-label={markedDates?.has(day) ? `${day}, has tasks` : day}
											data-marked={markedDates?.has(day) || undefined}
											aria-current={
												day === key(now) ? 'date' : undefined
											}
											aria-pressed={
												Boolean(value && day === key(date))
											}
											autoFocus={
												Boolean(value && day === key(date)) ||
												(!value && day === key(now))
											}
											onClick={() => {
												onChange(day)
												close()
											}}
										>
											{i + 1}
										</button>
									)
								})}
							</div>
							{markedDates && <small className={s.legend}>Day with tasks</small>}
						</>
					)}
					{mode !== 'date' && (
						<div className={s.time}>
							<div>
								<small>Hours</small>
								<Select
									label="Hours"
									value={selectedHour}
									options={timeMode ? hoursOptions.slice(0, 24) : hoursOptions}
									onChange={h => setTime(h, selectedMinute)}
								/>
							</div>
							<div>
								<small>Minutes</small>
								<Select
									label="Minutes"
									value={selectedMinute}
									options={selectedHour === maxHours ? minutes.slice(0, 1) : minutes}
									onChange={m => setTime(selectedHour, m)}
								/>
							</div>
						</div>
					)}
					<div className={s.actions}>
						{clearable && <button
							className={s.clear}
							type="button"
							onClick={() => {
								onChange('')
								close()
							}}
						>
							Clear
						</button>}
						<button type="button" onClick={close}>
							Done
						</button>
					</div>
				</section>
			)}
		</div>
	)
}
