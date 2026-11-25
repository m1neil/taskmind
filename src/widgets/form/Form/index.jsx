import stl from './Form.module.scss'

const Form = ({ onSubmit, children, footer }) => {
	return (
		<form
			className={stl['form']}
			onSubmit={onSubmit}
		>
			<div className={stl['form-fields']}>{children}</div>
			{footer}
		</form>
	)
}

export default Form
