'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Network, Zap, GraduationCap, Database,
  FileText, Cpu
} from 'lucide-react'

const links = [
  { href: '/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
  { href: '/dashboard/transactions', icon: <Zap size={16} />, label: 'Transacciones' },
  { href: '/dashboard/grados', icon: <GraduationCap size={16} />, label: 'Grados' },
  { href: '/dashboard/network', icon: <Network size={16} />, label: 'Red P2P' },
  { href: '/dashboard/data', icon: <Database size={16} />, label: 'Catálogos' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const nodeId = process.env.NEXT_PUBLIC_NODE_ID || 'nodo-1'
  const nodeName = process.env.NEXT_PUBLIC_NODE_NAME || 'Nodo Blockchain'
  const port = process.env.NEXT_PUBLIC_NODE_PORT || '8001'

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-surface border-r border-border flex flex-col z-10">
      {/* Logo */}
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-accent/10 border border-accent/20">
            <Cpu size={18} className="text-accent" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm leading-tight">BlockChain</p>
            <p className="text-xs text-text-secondary">Red Académica</p>
          </div>
        </div>

        {/* Node info */}
        <div className="bg-bg border border-border rounded-lg p-3 space-y-1">
          <div className="flex items-center gap-2">
            <span className="status-dot online" />
            <span className="text-xs text-white font-medium">{nodeName}</span>
          </div>
          <p className="text-xs text-text-secondary font-mono">ID: {nodeId}</p>
          <p className="text-xs text-text-secondary font-mono">Puerto: :{port}</p>
          {process.env.NEXT_PUBLIC_ZEROTIER_IP && (
            <p className="text-xs text-accent font-mono">{process.env.NEXT_PUBLIC_ZEROTIER_IP}</p>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const active = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                active
                  ? 'bg-accent/10 text-accent border border-accent/20 font-medium'
                  : 'text-text-secondary hover:text-white hover:bg-surface2'
              }`}
            >
              <span className={active ? 'text-accent' : 'text-text-secondary'}>{link.icon}</span>
              {link.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <a
          href="/api/docs"
          target="_blank"
          className="flex items-center gap-2 text-xs text-text-secondary hover:text-accent transition-colors"
        >
          <FileText size={12} />
          OpenAPI Docs
        </a>
        <p className="text-xs text-text-muted mt-2">v1.0.0 · Next.js + Supabase</p>
      </div>
    </aside>
  )
}
