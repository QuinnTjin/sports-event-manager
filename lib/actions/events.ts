'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAction, ValidationError, handleSupabaseError } from '@/lib/actions'
import type { Event, EventInsert, EventUpdate } from '@/lib/supabase/database.types'

// Validation schemas
const eventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  sport_type: z.string().min(1, 'Sport type is required'),
  description: z.string().optional(),
  date_time: z.string().min(1, 'Date and time is required'),
  location: z.string().min(1, 'Location is required'),
  max_participants: z.number().int().positive('Must be a positive number').optional(),
})

/**
 * Get all events for the current user
 */
export const getEvents = createAction(async () => {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Fetch events for the user
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('user_id', user.id)
    .order('date_time', { ascending: true })

  if (error) handleSupabaseError(error)

  return data as Event[]
})

/**
 * Get a single event by ID
 */
export const getEvent = createAction(async (eventId: string) => {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Fetch the event
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .eq('user_id', user.id)
    .single()

  if (error) handleSupabaseError(error)

  return data as Event
})

/**
 * Create a new event
 */
export const createEvent = createAction(async (formData: FormData) => {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Parse and validate form data
  const rawData = {
    title: formData.get('title') as string,
    sport_type: formData.get('sport_type') as string,
    description: formData.get('description') as string,
    date_time: formData.get('date_time') as string,
    location: formData.get('location') as string,
    max_participants: formData.get('max_participants')
      ? parseInt(formData.get('max_participants') as string)
      : undefined,
  }

  const result = eventSchema.safeParse(rawData)
  if (!result.success) {
    throw new ValidationError(result.error.errors[0].message)
  }

  const eventData: EventInsert = {
    ...result.data,
    user_id: user.id,
  }

  // Insert the event
  const { data, error } = await supabase
    .from('events')
    .insert(eventData)
    .select()
    .single()

  if (error) handleSupabaseError(error)

  revalidatePath('/dashboard')

  return data as Event
})

/**
 * Update an existing event
 */
export const updateEvent = createAction(async (eventId: string, formData: FormData) => {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Parse and validate form data
  const rawData = {
    title: formData.get('title') as string,
    sport_type: formData.get('sport_type') as string,
    description: formData.get('description') as string,
    date_time: formData.get('date_time') as string,
    location: formData.get('location') as string,
    max_participants: formData.get('max_participants')
      ? parseInt(formData.get('max_participants') as string)
      : undefined,
  }

  const result = eventSchema.safeParse(rawData)
  if (!result.success) {
    throw new ValidationError(result.error.errors[0].message)
  }

  const eventData: EventUpdate = result.data

  // Update the event
  const { data, error } = await supabase
    .from('events')
    .update(eventData)
    .eq('id', eventId)
    .eq('user_id', user.id) // Ensure user owns the event
    .select()
    .single()

  if (error) handleSupabaseError(error)

  revalidatePath('/dashboard')

  return data as Event
})

/**
 * Delete an event
 */
export const deleteEvent = createAction(async (eventId: string) => {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Delete the event
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId)
    .eq('user_id', user.id) // Ensure user owns the event

  if (error) handleSupabaseError(error)

  revalidatePath('/dashboard')

  return { success: true }
})
