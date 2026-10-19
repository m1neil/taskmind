import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import store from '@/app/store/index.js'
import AppInit from '@/app/init/AppInit.jsx'
import { RouterProvider } from 'react-router/dom'
import router from '@/app/router/index.jsx'
import '@/app/styles/index.scss'

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<Provider store={store}>
			<AppInit />
			<RouterProvider router={router} />
		</Provider>
	</StrictMode>,
)
