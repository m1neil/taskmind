import { Outlet } from 'react-router'
import Checkbox from '@/shared/components/form/Checkbox/index.jsx'

const AuthLayout = () => {
	return (
		<div className="auth-layout">
			<div className="auth-sidebar">
				<div className="auth-logo">
					<img
						src=""
						alt=""
					/>
				</div>
				<div className="auth-overline">TASKS, CALENDAR, AI PLANNING</div>
				<h1 className="auth-title">
					Plan, focus, and finish with AI on your side.
				</h1>
				<div className="auth-text">
					<p>
						TaskFlow brings your tasks, calendar, and AI planning into one calm
						workspace so your team always knows what comes next.
					</p>
				</div>
				<ul className="auth-list task-list">
					<li className="task-list-item">
						AI plans your day around real deadlines
					</li>
					<li className="task-list-item">
						Board, list, and calendar stay in sync
					</li>
					<li className="task-list-item">
						Focus mode that protects your deep work
					</li>
				</ul>
				<div className="auth-ai-focus ai-focus">
					<div className="ai-focus-top">
						<div className="ai-focus-title">Today's focus</div>
						<div className="ai-focus-tag">AI PLANNED</div>
					</div>
					<div className="ai-focus-list ai-focus-list">
						<Checkbox
							label="Accept Terms and Conditions"
							checked
						/>
						<Checkbox
							label="Review design handoff with Alex"
							checked
						/>
						<Checkbox label="Prepare sprint planning notes" />
					</div>
				</div>
				<div className="auth-footer">TRUSTED BY 12,000+ TEAMS</div>
			</div>
			<Outlet />
		</div>
	)
}

export default AuthLayout
