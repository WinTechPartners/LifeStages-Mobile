"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSubscription } from "@/context/subscription-context"

// Pages that are not part of the member app (marketing, church leader tools, legal).
const HIDDEN_PREFIXES = [
  "/subscription", "/church", "/my-church", "/connect", "/privacy", "/terms",
  "/influencer", "/demo", "/support", "/es", "/pt", "/vi", "/sermon", "/account",
]

function profileIsPersonalized(): boolean {
  try {
    const p = JSON.parse(localStorage.getItem("userProfile") || "{}")
    return !!(p.ageBand || p.ageRange)
  } catch {
    return false
  }
}

export function PersonalizeCta() {
  const pathname = usePathname()
  const { tier, isLoading } = useSubscription()
  const [personalized, setPersonalized] = useState(true)

  useEffect(() => {
    const sync = () => setPersonalized(profileIsPersonalized())
    sync()
    window.addEventListener("profile-updated", sync)
    window.addEventListener("lifestages-profile-changed", sync)
    return () => {
      window.removeEventListener("profile-updated", sync)
      window.removeEventListener("lifestages-profile-changed", sync)
    }
  }, [pathname])

  if (isLoading) return null
  if (HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null

  const isPaid = tier === "premium" || tier === "trial"
  if (isPaid && (personalized || pathname === "/profile")) return null

  const href = isPaid ? "/profile" : "/subscription"
  const message = isPaid ? "Tell us your life stage to personalize everything." : "This is the general version. Want it written for you?"
  const button = isPaid ? "Set up my profile" : "Make this yours"

  return (
    <div className="w-full bg-[#0c1929] border-b border-amber-400/40 pt-[env(safe-area-inset-top,0px)]">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 py-2">
        <p className="text-sm font-semibold leading-snug text-white">{message}</p>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Link
            href={href}
            className="rounded-full bg-amber-400 px-3 py-1.5 text-sm font-bold text-gray-900 active:scale-95 transition-transform"
          >
            {button}
          </Link>
          {!isPaid && (
            <Link href="/personalization" className="text-sm font-semibold text-amber-300 underline">
              See examples
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
