"use client"

import { useTransition } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { createEvent, updateEvent } from "@/lib/actions/events"
import type { Event } from "@/lib/supabase/database.types"

const eventFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  sport_type: z.string().min(1, "Sport type is required"),
  description: z.string().optional(),
  date_time: z.string().min(1, "Date and time is required"),
  location: z.string().min(1, "Location is required"),
  max_participants: z.string().optional(),
})

type EventFormValues = z.infer<typeof eventFormSchema>

interface EventFormDialogProps {
  isOpen: boolean
  onClose: () => void
  mode: "create" | "edit"
  event?: Event
}

export default function EventFormDialog({
  isOpen,
  onClose,
  mode,
  event,
}: EventFormDialogProps) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: event?.title || "",
      sport_type: event?.sport_type || "",
      description: event?.description || "",
      date_time: event?.date_time
        ? new Date(event.date_time).toISOString().slice(0, 16)
        : "",
      location: event?.location || "",
      max_participants: event?.max_participants?.toString() || "",
    },
  })

  function onSubmit(values: EventFormValues) {
    startTransition(async () => {
      const formData = new FormData()
      formData.append("title", values.title)
      formData.append("sport_type", values.sport_type)
      formData.append("description", values.description || "")
      formData.append("date_time", values.date_time)
      formData.append("location", values.location)
      if (values.max_participants) {
        formData.append("max_participants", values.max_participants)
      }

      const result =
        mode === "create"
          ? await createEvent(formData)
          : await updateEvent(event!.id, formData)

      if (result.success) {
        toast.success(
          mode === "create"
            ? "Event created successfully!"
            : "Event updated successfully!"
        )
        form.reset()
        onClose()
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Event" : "Edit Event"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Fill in the details to create a new sports event."
              : "Update the event details below."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Summer Basketball Tournament"
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Sport Type */}
            <FormField
              control={form.control}
              name="sport_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sport Type</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Basketball, Soccer, Tennis, etc."
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Describe your event..."
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date and Time */}
            <FormField
              control={form.control}
              name="date_time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date and Time</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location */}
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="City Park Basketball Court"
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Max Participants */}
            <FormField
              control={form.control}
              name="max_participants"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Participants (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="20"
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Leave empty for unlimited participants
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? mode === "create"
                    ? "Creating..."
                    : "Saving..."
                  : mode === "create"
                  ? "Create Event"
                  : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
