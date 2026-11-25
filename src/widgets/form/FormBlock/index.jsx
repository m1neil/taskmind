import stl from './FormBlock.module.scss'

const FormBlock = ({ title, suptitle, text, children }) => {
	return (
		<div className={stl['form-block']}>
			{suptitle && (
				<div className={`${stl['form-block-suptitle']} suptitle`}>
					{suptitle}
				</div>
			)}
			{title && <h2 className={stl['form-block-title']}>{title}</h2>}
			{text && <p className={stl['form-block-text']}>{text}</p>}
			{children}
		</div>
	)
}

export default FormBlock
