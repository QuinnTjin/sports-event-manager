"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Event } from "@/lib/supabase/database.types"
import { CalendarIcon, MapPinIcon, UsersIcon, SearchIcon } from "lucide-react"
import EventFormDialog from "./event-form-dialog"
import DeleteEventDialog from "./delete-event-dialog"

interface EventsListProps {
  events: Event[]
}

export default function EventsList({ events }: EventsListProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [sportFilter, setSportFilter] = useState<string>("all")
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [deletingEvent, setDeletingEvent] = useState<Event | null>(null)
  const router = useRouter()

  // Get unique sport types for filter
  const sportTypes = Array.from(new Set(events.map(e => e.sport_type)))

  // Filter events based on search and sport type
  const filteredEvents = events.filter(event => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesSport = sportFilter === "all" || event.sport_type === sportFilter

    return matchesSearch && matchesSport
  })

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date)
  }

  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-zinc-900">
        <p className="text-lg text-gray-500 dark:text-gray-400">
          No events yet. Create your first event to get started!
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={sportFilter === "all" ? "default" : "outline"}
            onClick={() => setSportFilter("all")}
          >
            All
          </Button>
          {sportTypes.map(sport => (
            <Button
              key={sport}
              variant={sportFilter === sport ? "default" : "outline"}
              onClick={() => setSportFilter(sport)}
            >
              {sport}
            </Button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-zinc-900">
          <p className="text-gray-500 dark:text-gray-400">
            No events match your search criteria.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map(event => (
            <Card key={event.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{event.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {event.sport_type}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {event.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {event.description}
                  </p>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <CalendarIcon className="h-4 w-4" />
                    <span>{formatDate(event.date_time)}</span>
                  </div>

                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <MapPinIcon className="h-4 w-4" />
                    <span>{event.location}</span>
                  </div>

                  {event.max_participants && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <UsersIcon className="h-4 w-4" />
                      <span>Max {event.max_participants} participants</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setEditingEvent(event)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => setDeletingEvent(event)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      {editingEvent && (
        <EventFormDialog
          isOpen={!!editingEvent}
          onClose={() => setEditingEvent(null)}
          mode="edit"
          event={editingEvent}
        />
      )}

      {/* Delete Dialog */}
      {deletingEvent && (
        <DeleteEventDialog
          isOpen={!!deletingEvent}
          onClose={() => setDeletingEvent(null)}
          event={deletingEvent}
        />
      )}
    </div>
  )
}
