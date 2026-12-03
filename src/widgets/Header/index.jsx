import { useEffect,useRef } from 'react'
import AccountMenu from '@/features/accountMenu'
import s from './Header.module.scss'

export default function Header({name,search,onSearch}) {
	const input=useRef(null)
	useEffect(()=>{
		const shortcut=e=>{
			if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
				e.preventDefault(); input.current?.focus()
			}
		}
		window.addEventListener('keydown',shortcut)
		return ()=>window.removeEventListener('keydown',shortcut)
	},[])
	return <header className={s.header}><label className={s.search}><i className="--icon-search"/>
		<input ref={input} type="search" aria-label="Search tasks and tags" placeholder="Search tasks and tags…" value={search} onChange={e=>onSearch(e.target.value)}/><kbd>⌘ K</kbd></label>
		<button className={s.bell} disabled aria-label="Notifications unavailable" title="Notifications unavailable"><i className="--icon-bell"/></button>
		<AccountMenu triggerClass={s.avatar}>{(name||'U')[0].toUpperCase()}</AccountMenu></header>
}
