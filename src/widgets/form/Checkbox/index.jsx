import styles from './Checkbox.module.scss'
import Error from '../Error'

const Checkbox = ({
	label,
	checked,
	controlledChecked,
	notLineThrough,
	error,
	classIcon,
	...rest
}) => {
	return (
		<div>
			<label
				className={`${styles.checkbox} ${notLineThrough ? styles['not-line-through'] : ''} ${classIcon ?? '--icon-check'}`}
			>
				<span>{label}</span>
				<input
					type="checkbox"
					{...(controlledChecked === undefined ? {defaultChecked: checked} : {checked: controlledChecked})}
					{...rest}
				/>
			</label>
			{error && <Error text="You must accept the terms to continue" />}
		</div>
	)
}

export default Checkbox
