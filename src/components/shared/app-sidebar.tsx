"use client"

import Link from "next/link"
import {
  ArrowRightLeft,
  LayoutGrid,
  LogOut,
  PiggyBank,
} from "lucide-react"
import { Logo } from "./logo"
import { Button } from "@/components/ui/button"
import { logout } from "@/lib/actions"
import type { User } from "@/lib/definitions"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/transactions", label: "Transactions", icon: ArrowRightLeft },
  { href: "/budget", label: "Budget", icon: PiggyBank },
]

interface AppSidebarProps {
  user: User;
  onLinkClick?: () => void;
}

export function AppSidebar({ user, onLinkClick }: AppSidebarProps) {
  const pathname = usePathname()
  
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
  }

  return (
    <div className="flex h-full max-h-screen flex-col gap-2">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Logo />
      </div>
      <div className="flex-1">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onLinkClick}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                pathname.startsWith(link.href) && "bg-muted text-primary"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto p-4 border-t">
          <div className="flex items-center gap-3 mb-4">
              <Avatar>
                  <AvatarImage src={`https://avatar.vercel.sh/${user.email}.png`} alt={user.name} />
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="overflow-hidden">
                  <p className="font-semibold truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
          </div>
        <form action={logout}>
          <Button variant="ghost" className="w-full justify-start">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </form>
      </div>
    </div>
  )
}
