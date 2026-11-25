import styles from './Button.module.scss'

const Button = ({
	text = '',
	border = '',
	size = '',
	icon = '',
	fullWidth = '',
	...rest
}) => {
	const sizeClass = size ? styles[`button--${size}`] : ''
	const borderClass = border ? styles['button--border'] : ''
	const iconClass = icon ?? ''
	const widthClass = fullWidth ? styles['button--long'] : ''
	const classNames = [
		styles.button,
		borderClass,
		sizeClass,
		iconClass,
		widthClass,
	].join(' ')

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
