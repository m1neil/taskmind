import styles from './Button.module.scss'

const Button = ({
	text = '',
	border = '',
	size = '',
	icon = '',
	fullWidth = '',
	className = '',
	...rest
}) => {
	const sizeClass = size ? styles[`button--${size}`] : ''
	const borderClass = border ? styles['button--border'] : ''
	const widthClass = fullWidth ? styles['button--long'] : ''
	const classNames = [
		styles.button,
		borderClass,
		sizeClass,
		icon,
		widthClass,
		className,
	]
		.filter(Boolean)
		.join(' ')

	return (
		<button
			className={classNames}
			{...rest}
		>
			{text}
		</button>
	)
}

export default Button
