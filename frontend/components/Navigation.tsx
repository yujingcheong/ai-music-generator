'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Music, Mic2, Drum, Library, Home } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/generate/text-to-music', label: 'Text to Music', icon: Music },
  { href: '/generate/voice-clone', label: 'Voice Clone', icon: Mic2 },
  { href: '/generate/beats', label: 'Beats', icon: Drum },
  { href: '/library', label: 'Library', icon: Library },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="bg-dark-200 border-b border-gray-800">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
              <Music className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg hidden sm:block">AI Music</span>
          </Link>

          <div className="flex items-center gap-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 rounded-lg transition text-sm',
                  pathname === href
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-dark-100'
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:block">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}
