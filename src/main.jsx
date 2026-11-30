import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import store from '@/app/store/index.js'
import { RouterProvider } from 'react-router/dom'
import router from '@/app/router/index.jsx'
import { applyAppearance, readCachedAppearance } from '@/shared/lib/appearance'
import '@/shared/styles/style.scss'

applyAppearance(readCachedAppearance(), { cache: false })

const root = createRoot(document.getElementById('root'))

root.render(
	<StrictMode>
		<Provider store={store}>
			<RouterProvider router={router} />
		</Provider>
	</StrictMode>,
)
