
"use client"

import { useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { PanelLeft } from "lucide-react"
import { AppSidebar } from "./app-sidebar"
import { ThemeToggle } from "./theme-toggle"
import type { User } from "@/lib/definitions"

export function AppHeader({ user }: { user: User }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="md:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs p-0">
          <AppSidebar user={user} onLinkClick={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  )
}
