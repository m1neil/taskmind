import { useId, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import styles from './Input.module.scss'
import Error from '@/widgets/form/Error/index'
import LevelPassword from '../LevelPassword'

const Input = ({
	label,
	hint,
	error,
	icon,
	type,
	noLevelPassword,
	...rest
}) => {
	const { control } = useFormContext()
	const [isShowPass, setIsShowPass] = useState(false)
	const isPassword = rest.name === 'password'
	const inputId = useId()
	const value = useWatch({ control, name: rest.name })

	return (
		<div className={styles.input}>
			{label && (
				<label
					htmlFor={inputId}
					className={styles['input-label']}
				>
					{label}
				</label>
			)}
			<div className={`${styles['input-field']} ${icon ?? ''}`}>
				<input
					{...rest}
					data-error={!!error}
					data-password={isPassword}
					id={inputId}
					type={isPassword && isShowPass ? 'text' : type}
					autoComplete="off"
				/>
				{isPassword && (
					<button
						className={styles[`input-switcher`]}
						data-show={isShowPass ? 'show' : ''}
						type="button"
						onClick={() => setIsShowPass(!isShowPass)}
					>
						<span className="--icon-eye"></span>
						<span className="--icon-eye-close"></span>
					</button>
				)}
			</div>
			{!noLevelPassword && isPassword && !error && value.length >= 8 && (
				<LevelPassword password={value} />
			)}
			{hint && isPassword && !error && value.length < 8 ? (
				<div className={styles['input-hint']}>{hint}</div>
			) : (
				<div className={styles['input-hint']}>{hint}</div>
			)}
			{error && <Error text={error} />}
		</div>
	)
}

export default Input
