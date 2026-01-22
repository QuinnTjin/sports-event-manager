"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { logout } from "@/lib/actions/auth"

export default function LogoutButton() {
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(async () => {
      await logout()
      // Server action will redirect to login
    })
  }

  return (
    <Button
      variant="outline"
      onClick={handleLogout}
      disabled={isPending}
    >
      {isPending ? "Logging out..." : "Logout"}
    </Button>
  )
}
