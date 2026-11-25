import stl from './Error.module.scss'

const Error = ({ text }) => {
	return <div className={`${stl.error} --icon-alert`}>{text}</div>
}

export default Error
