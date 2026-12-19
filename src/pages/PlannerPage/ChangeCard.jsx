import Button from '@/widgets/form/Button'
import s from './Rescheduling.module.scss'

export default function ChangeCard({
	preview,
	onApply,
	onDiscard,
	busy,
	status,
}) {
	return ( 
		<section
			className={s.changes}
			aria-label="Schedule changes"
		>
			<strong>
				{preview.rows.length
					? `Schedule changes · ${preview.rows.length}`
					: 'No task moved'}
			</strong>
			<ul>
				{preview.rows.map(row => (
					<li key={row.key}>
						<b>{row.title}</b>
						<span>
							<del>{row.from}</del>
							<i aria-label="changes to">→</i>
							<em>{row.to}</em>
						</span>
						{row.reason && <small>{row.reason}</small>}
					</li>
				))}
			</ul>
			<div className={s.load}>
				Day load · {preview.date}
				<b>
					{preview.before}% → {preview.after}%
				</b>
				<progress
					aria-label="Proposed day load"
					max="100"
					value={preview.after}
				/>
			</div>
			{status ? (
				<small>{status}</small>
			) : (
				<div className={s.actions}>
					<Button
						text={busy ? 'Applying…' : 'Apply changes'}
						disabled={busy}
						onClick={onApply}
					/>
					<Button
						border
						text="Discard"
						disabled={busy}
						onClick={onDiscard}
					/>
				</div>
			)}
		</section>
	)
}
