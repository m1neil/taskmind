import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import s from './Select.module.scss'

export default function Select({
	label,
	value,
	options,
	onChange,
	icon,
	prefix = '',
}) {
	const id = useId()
	const root = useRef(null)
	const list = useRef(null)
	const selected = options.findIndex(option => option.value === value)
	const [active, setActive] = useState(null)
	const open = active !== null
	useLayoutEffect(() => {
		if (!open) return
		const menu = list.current,
			anchor = root.current
		const dialog = anchor.closest('dialog')
		function place() {
			const box = anchor.getBoundingClientRect()
			const bounds = dialog?.getBoundingClientRect()
			const below =
				Math.min(window.innerHeight, bounds?.bottom ?? Infinity) -
				box.bottom -
				14
			const above = box.top - Math.max(0, bounds?.top ?? 0) - 14
			const up = below < Math.min(menu.scrollHeight + 2, 190) && above > below
			menu.dataset.side = up ? 'above' : 'below'
			menu.style.setProperty(
				'--available',
				`${Math.max(0, up ? above : below)}px`,
			)
		}
		place()
		window.addEventListener('resize', place)
		window.addEventListener('scroll', place, true)
		return () => {
			window.removeEventListener('resize', place)
			window.removeEventListener('scroll', place, true)
		}
	}, [open])
	useEffect(() => {
		if (!open) return
		const outside = event => {
			if (!root.current?.contains(event.target)) setActive(null)
		}
		document.addEventListener('pointerdown', outside)
		return () => document.removeEventListener('pointerdown', outside)
	}, [open])
	useEffect(() => {
		const option = list.current?.children[active]
		if (!open || !option) return
		const menu = list.current
		if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop
		else if (
			option.offsetTop + option.offsetHeight >
			menu.scrollTop + menu.clientHeight
		)
			menu.scrollTop =
				option.offsetTop + option.offsetHeight - menu.clientHeight
	}, [id, active, open])
	function choose(index) {
		if (options[index]) onChange(options[index].value)
		setActive(null)
	}
	function keyDown(e) {
		if (e.key === 'Escape' && open) {
			e.preventDefault()
			e.stopPropagation()
			setActive(null)
			return
		}
		if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
			e.preventDefault()
			if (e.key === 'Home') setActive(0)
			else if (e.key === 'End') setActive(options.length - 1)
			else
				setActive(
					open
						? Math.max(
								0,
								Math.min(
									options.length - 1,
									active + (e.key === 'ArrowDown' ? 1 : -1),
								),
							)
						: Math.max(0, selected),
				)
		} else if (open && ['Enter', ' '].includes(e.key)) {
			e.preventDefault()
			choose(active)
		} else if (e.key.length === 1 && e.key.trim() && !e.ctrlKey && !e.metaKey) {
			const next = options.findIndex(o =>
				o.label.toLowerCase().startsWith(e.key.toLowerCase()),
			)
			if (next >= 0) {
				e.preventDefault()
				setActive(next)
			}
		}
	}
	return (
		<div
			ref={root}
			className={s.select}
		>
			<button
				type="button"
				className={s.trigger}
				role="combobox"
				aria-label={`${label}: ${options[selected]?.label ?? ''}`}
				aria-expanded={open}
				aria-controls={id}
				aria-haspopup="listbox"
				aria-activedescendant={open ? `${id}-${active}` : undefined}
				onClick={() => setActive(open ? null : Math.max(0, selected))}
				onBlur={() => setActive(null)}
				onKeyDown={keyDown}
			>
				{icon}
				<span>
					{prefix}
					{options[selected]?.label ?? label}
				</span>
				<i aria-hidden="true" />
			</button>
			<ul
				ref={list}
				id={id}
				role="listbox"
				aria-label={label}
				hidden={!open}
				className={s.list}
			>
				{options.map((option, index) => (
					<li
						role="option"
						key={option.value}
						id={`${id}-${index}`}
						aria-selected={index === selected}
						data-active={index === active}
						onMouseDown={e => e.preventDefault()}
						onClick={() => choose(index)}
					>
						{option.label}
						{index === selected && <b aria-hidden="true">✓</b>}
					</li>
				))}
			</ul>
		</div>
	)
}
