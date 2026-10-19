import frontRoutes, { KEY_LAYOUTS } from '@/shared/config/routes/frontRoutes.js'

const pages = import.meta.glob('../../pages/**/*.jsx')
const pagesListMainLayout = Object.keys(frontRoutes.pages.mainLayout)
const pagesListSecondLayout = Object.keys(frontRoutes.pages.authLayout)

const createRoutes = (pagesList, layout) => {
	return pagesList.map(page => {
		const path = `../../pages/${page}/index.jsx`
		return {
			...frontRoutes.pages[layout][page],
			lazy: async () => {
				const importer = pages[path]
				if (!importer) throw new Error(`Page module not found: ${path}`)
				const mod = await importer()
				return { Component: mod.default }
			},
		}
	})
}

const appRouterRoutesMainLayout = createRoutes(
	pagesListMainLayout,
	KEY_LAYOUTS.mainLayout,
)
const appRouterRoutesSecondLayout = createRoutes(
	pagesListSecondLayout,
	KEY_LAYOUTS.authLayout,
)

export { appRouterRoutesMainLayout, appRouterRoutesSecondLayout }
