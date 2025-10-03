"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)} className="text-zinc-400">
        <Menu className="h-6 w-6" />
        <span className="sr-only">Open menu</span>
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm">
          <div className="fixed top-0 right-0 w-full h-full max-w-xs bg-zinc-900 shadow-lg p-6 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="font-bold text-xl">KodeCollab</div>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-zinc-400">
                <X className="h-6 w-6" />
                <span className="sr-only">Close menu</span>
              </Button>
            </div>

            <nav className="flex flex-col gap-4">
              <Link
                to="#features"
                className="text-zinc-400 hover:text-white transition-colors py-2 border-b border-zinc-800"
                onClick={() => setIsOpen(false)}
              >
                Features
              </Link>
              <Link
                to="#languages"
                className="text-zinc-400 hover:text-white transition-colors py-2 border-b border-zinc-800"
                onClick={() => setIsOpen(false)}
              >
                Languages
              </Link>
              <Link
                to="#pricing"
                className="text-zinc-400 hover:text-white transition-colors py-2 border-b border-zinc-800"
                onClick={() => setIsOpen(false)}
              >
                Pricing
              </Link>
              <Link
                to="#docs"
                className="text-zinc-400 hover:text-white transition-colors py-2 border-b border-zinc-800"
                onClick={() => setIsOpen(false)}
              >
                Docs
              </Link>
            </nav>

            <div className="mt-auto space-y-4">
              <Button
                variant="outline"
                className="w-full border-zinc-700 text-zinc-300"
                onClick={() => setIsOpen(false)}
              >
                Log in
              </Button>
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white" onClick={() => setIsOpen(false)}>
                Sign up free
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
