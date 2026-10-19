const Checkbox = ({ label, checked, error, ...rest }) => {
	return (
		<div>
			<label>
				{label}
				<input
					type="checkbox"
					defaultChecked={checked}
					{...rest}
				/>
			</label>
			{error && <span className="error">{error}</span>}
		</div>
	)
}

export default Checkbox
