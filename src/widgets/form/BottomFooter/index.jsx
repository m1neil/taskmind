import Button from '../Button'
import stl from './BottomFooter.module.scss'

const BottomFooter = ({ textDivider, link }) => {
	const { accompanyingText, linkText, href } = link
	return (
		<div className="bottom-footer">
			<div className={stl['bottom-footer-divider']}>
				<span>{textDivider}</span>
			</div>
			<div className={stl['bottom-footer-services']}>
				<Button
					border
					icon="--icon-google"
					size="big"
					type="button"
					text="Google"
				/>
				<Button
					border
					size="big"
					icon="--icon-github"
					type="button"
					text="GitHub"
				/>
			</div>
			<div className={stl['bottom-footer-message']}>
				{accompanyingText} <a href={href}>{linkText}</a>
			</div>
		</div>
	)
}

export default BottomFooter
