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

// Signal to the static splash that React has taken over.
// This triggers the smooth fade-out via CSS transition.
// Small delay ensures the browser has painted the initial frame.
requestAnimationFrame(() => {
	requestAnimationFrame(() => {
		document.documentElement.dataset.hydrated = 'true'
	})
})
