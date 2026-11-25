import stl from './LevelPassword.module.scss'

const LevelPassword = ({ password }) => {
	// const levelsPassword = ['week', 'strong', 'extra']

	const getAccessLevelPassword = password => {
		const regExpCharacters = /[a-z]/i
		const regExpDigits = /[0-9]/
		const regExpSymbols = /[^a-zA-Z0-9\s]/g
		const regExps = [regExpCharacters, regExpDigits, regExpSymbols]
		const level = regExps.filter(regExp => regExp.test(password)).length

		return level + (password.length > 15 ? 1 : 0)
	}

	const level = getAccessLevelPassword(password)

	const statusItems = Array.from({ length: 4 })

	console.log('level', level)

	return (
		<div className={stl['level-pass']}>
			{statusItems.map((_, i) => (
				<span
					data-complete={i < level}
					key={i}
				></span>
			))}
		</div>
	)
}

export default LevelPassword
