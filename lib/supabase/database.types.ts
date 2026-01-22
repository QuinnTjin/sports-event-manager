/**
 * Database type definitions for Supabase
 * This file defines the schema structure for type-safe database operations
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      events: {
        Row: {
          id: string
          user_id: string
          name: string
          sport_type: string
          date_time: string
          description: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          sport_type: string
          date_time: string
          description: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          sport_type?: string
          date_time?: string
          description?: string
          created_at?: string
          updated_at?: string
        }
      }
      venue: {
        Row: {
          id: string
          name: string
          address: string | null
          capacity: number | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          address?: string | null
          capacity?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          address?: string | null
          capacity?: number | null
          created_at?: string
        }
      }
      event_venues: {
        Row: {
          id: string
          event_id: string
          venue_id: string
          created_at: string
        }
        Insert: {
          id?: string
          event_id: string
          venue_id: string
          created_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          venue_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Convenience types for easier access
export type Event = Database['public']['Tables']['events']['Row']
export type EventInsert = Database['public']['Tables']['events']['Insert']
export type EventUpdate = Database['public']['Tables']['events']['Update']

export type Venue = Database['public']['Tables']['venue']['Row']
export type VenueInsert = Database['public']['Tables']['venue']['Insert']
export type VenueUpdate = Database['public']['Tables']['venue']['Update']

export type EventVenue = Database['public']['Tables']['event_venues']['Row']
export type EventVenueInsert = Database['public']['Tables']['event_venues']['Insert']

// Extended types with relationships
export type EventWithVenues = Event & {
  venues: Venue[]
}
