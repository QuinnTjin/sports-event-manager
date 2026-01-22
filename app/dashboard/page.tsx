import { requireAuth } from "@/lib/supabase/server"
import LogoutButton from "./logout-button"

export default async function DashboardPage() {
  // Get the authenticated user
  const user = await requireAuth()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950">
      {/* Header */}
      <header className="border-b bg-white dark:bg-zinc-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold">Sports Event Manager</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {user.email}
            </p>
          </div>
          <LogoutButton />
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Welcome to your dashboard!</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Manage your sports events and venues
          </p>
        </div>

        {/* Placeholder for events list */}
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-zinc-900">
          <p className="text-gray-500 dark:text-gray-400">
            No events yet. Create your first event to get started!
          </p>
        </div>
      </main>
    </div>
  )
}
