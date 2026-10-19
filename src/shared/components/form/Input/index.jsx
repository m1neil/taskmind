const Input = ({ label, hint, error, ...rest }) => {
	return (
		<div className="form-line">
			{label && (
				<label
					htmlFor="#"
					className="form-label"
				>
					{hint}
				</label>
			)}
			<div className="form-input">
				<input {...rest} />
			</div>
			{error && <div>{error}</div>}
		</div>
	)
}

export default Input
