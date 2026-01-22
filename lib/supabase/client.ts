import { createBrowserClient } from '@supabase/ssr'
import { Database } from './database.types'

/**
 * Creates a Supabase client for client-side operations
 *
 * IMPORTANT: Per requirements, avoid using this directly for database operations.
 * Use Server Actions instead. This client is mainly for:
 * - Auth state changes (onAuthStateChange)
 * - Real-time subscriptions (if needed)
 * - Client-side auth helpers
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
