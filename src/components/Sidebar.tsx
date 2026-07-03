import type { SectionId } from '../types'
import { navGroups } from '../data/navigation'
import { cn } from '../utils/classNames'

interface SidebarProps {
  active: SectionId
  onSelect: (id: SectionId) => void
  isOpen?: boolean
}

/** Left navigation: workspace sections grouped under subtle uppercase headers. */
export function Sidebar({ active, onSelect, isOpen = false }: SidebarProps) {
  return (
    <nav className={cn('sidebar', isOpen && 'sidebar--open')} aria-label="Primary">
      {navGroups.map((group) => (
        <div key={group.title} className="sidebar__group">
          <div className="sidebar__heading">{group.title}</div>
          <ul className="nav">
            {group.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={cn('nav__item', active === item.id && 'nav__item--active')}
                  onClick={() => onSelect(item.id)}
                  aria-current={active === item.id ? 'page' : undefined}
                  title={item.description}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
