import { useEffect, useState } from 'react'

const SLOW_HINT_DELAY = 12000

export default function AppLoadingScreen() {
	const [isSlow, setIsSlow] = useState(false)

	useEffect(() => {
		const timer = setTimeout(() => setIsSlow(true), SLOW_HINT_DELAY)
		return () => clearTimeout(timer)
	}, [])

	return (
		<div className="app-splash" role="status" aria-live="polite">
			<div className="app-splash__inner">
				<svg
					className="app-splash__mark"
					viewBox="0 0 40 40"
					width="64"
					height="64"
					aria-hidden="true"
				>
					<defs>
						<linearGradient
							id="app-splash-gradient"
							x1="0"
							x2="40"
							y1="0"
							y2="40"
							gradientUnits="userSpaceOnUse"
						>
							<stop
								stopColor="rgb(142,115,255)"
								offset="0"
							/>
							<stop
								stopColor="rgb(90,61,240)"
								offset="1"
							/>
						</linearGradient>
					</defs>
					<rect
						width="40"
						height="40"
						rx="10"
						fill="url(#app-splash-gradient)"
					/>
					<path
						d="M10.625 21.875L16.875 28.125L25.625 16.875"
						fill="none"
						stroke="#fff"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="3"
					/>
					<path
						d="M29.375 5.625L30.75 9.25L34.375 10.625L30.75 12L29.375 15.625L28 12L24.375 10.625L28 9.25Z"
						fill="#fff"
						fillOpacity="0.92"
					/>
				</svg>
				<div className="app-splash__brand">TaskMind</div>
				<p className="app-splash__status">
					{isSlow
						? 'Still loading... this can take a moment on a slow connection.'
						: 'Loading your workspace...'}
				</p>
				<div
					className="app-splash__dots"
					aria-hidden="true"
				>
					<span />
					<span />
					<span />
				</div>
			</div>
		</div>
	)
}
