import { requireAuth } from "@/lib/supabase/server"
import { getEvents } from "@/lib/actions/events"
import LogoutButton from "./logout-button"
import EventsList from "./events-list"
import CreateEventButton from "./create-event-button"

export default async function DashboardPage() {
  // Get the authenticated user
  const user = await requireAuth()

  // Fetch events
  const result = await getEvents()
  const events = result.success ? result.data : []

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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">My Events</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Manage your sports events
            </p>
          </div>
          <CreateEventButton />
        </div>

        {/* Events list */}
        <EventsList events={events} />
      </main>
    </div>
  )
}
