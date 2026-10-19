import {useNavigate} from 'react-router'
import useRegistration from '../model/useRegistration'
import {useRegistrationMutation} from '../api/registApi'
import {useDispatch} from 'react-redux'
import {setCredentials} from '@/entities/session'

const RegistrationForm = () => {
  const navigate = useNavigate()
  const {errors, handleSubmit, register} = useRegistration()
  const dispatch = useDispatch()
  const [registrationMutation, {isLoading, error}] = useRegistrationMutation()

  const submit = async userData => {
    const result = await registrationMutation(userData).unwrap()
    dispatch(setCredentials(result))
    return result
  }

  return (
    <div>
      <div>GET STARTED</div>
      <h2>Create your account</h2>
      <p>
        Start organizing your work in TaskFlow. It takes less than a minute.
      </p>
      <form
        onSubmit={handleSubmit(submit)}
        action="#"
        className="form"
      >
        <div className="form-line">
          <label
            htmlFor="#"
            className="form-label"
          ></label>
          <div className="form-input">
            <input
              type="text"
              placeholder=""
            />
          </div>
        </div>
        <div className="form-line">
          <label
            htmlFor="#"
            className="form-label"
          ></label>
          <div className="form-input">
            <input
              type="text"
              placeholder=""
            />
          </div>
        </div>
        <div className="form-line">
          <label
            htmlFor="#"
            className="form-label"
          ></label>
          <div className="form-input">
            <input
              type="text"
              placeholder=""
            />
          </div>
        </div>
        <div className="form-line">
          <label
            htmlFor="#"
            className="form-label"
          ></label>
          <div className="form-input">
            <input
              type="text"
              placeholder=""
            />
          </div>
        </div>
        <label className="form-checkbox">
          <input
            type="checkbox"
            name="privacy-policy"
          />
        </label>
        <button
          type="submit"
          className="form-button"
        ></button>
      </form>
    </div>
  )
}

export default RegistrationForm
