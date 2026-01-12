'use client'

import { usePathname } from 'next/navigation'
import { LucideIcon } from 'lucide-react'

interface NavigationItemProps {
  name: string
  href: string
  icon: LucideIcon
}

export default function NavigationItem({ name, href, icon: Icon }: NavigationItemProps) {
  const pathname = usePathname()
  const isActive = pathname === href

  return (
    <a
      href={href}
      className={`${
        isActive
          ? 'bg-blue-100 border-blue-500 text-blue-700 border-r-2'
          : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
    >
      <Icon
        className={`${
          isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
        } mr-3 flex-shrink-0 h-6 w-6`}
      />
      {name}
    </a>
  )
}
