/**
 * Generic action helper for type-safe server actions with consistent error handling
 * This ensures all server actions follow the same pattern and return predictable results
 *
 * NOTE: This file does NOT use 'use server' because it exports utility functions and classes.
 * Server actions that use these utilities should have 'use server' in their own files.
 */

/**
 * Standard action response type
 * - success: boolean indicating if the action succeeded
 * - data: the returned data if successful (generic type T)
 * - error: error message if failed
 */
export type ActionResponse<T = void> =
  | { success: true; data: T; error?: never }
  | { success: false; data?: never; error: string }

/**
 * Wraps a server action with consistent error handling
 *
 * Usage:
 * ```ts
 * export const myAction = createAction(async (input: string) => {
 *   const supabase = await createClient()
 *   const { data, error } = await supabase.from('table').select()
 *   if (error) throw new Error(error.message)
 *   return data
 * })
 * ```
 *
 * @param action - The async function to wrap
 * @returns A function that returns ActionResponse<T>
 */
export function createAction<TInput extends any[], TOutput>(
  action: (...args: TInput) => Promise<TOutput>
): (...args: TInput) => Promise<ActionResponse<TOutput>> {
  return async (...args: TInput): Promise<ActionResponse<TOutput>> => {
    try {
      const data = await action(...args)
      return { success: true, data }
    } catch (error) {
      // Re-throw Next.js redirect and notFound errors so they work properly
      if (isRedirectError(error)) {
        throw error
      }

      console.error('Action error:', error)

      // Extract error message
      const errorMessage = error instanceof Error
        ? error.message
        : 'An unexpected error occurred'

      return { success: false, error: errorMessage }
    }
  }
}

/**
 * Check if an error is a Next.js redirect or notFound error
 * These need to be re-thrown to work properly
 */
function isRedirectError(error: unknown): boolean {
  if (typeof error === 'object' && error !== null && 'digest' in error) {
    const digest = (error as { digest?: string }).digest
    return typeof digest === 'string' &&
           (digest.startsWith('NEXT_REDIRECT') || digest === 'NEXT_NOT_FOUND')
  }
  return false
}

/**
 * Validation error class for form validation errors
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

/**
 * Authentication error class
 */
export class AuthError extends Error {
  constructor(message: string = 'Unauthorized') {
    super(message)
    this.name = 'AuthError'
  }
}

/**
 * Helper to handle Supabase errors consistently
 */
export function handleSupabaseError(error: { message: string; code?: string }): never {
  console.error('Supabase error:', error)

  // Map common Supabase error codes to user-friendly messages
  const errorMap: Record<string, string> = {
    '23505': 'A record with this information already exists',
    '23503': 'Cannot delete: this record is referenced by other data',
    'PGRST116': 'No rows found',
  }

  const message = error.code && errorMap[error.code]
    ? errorMap[error.code]
    : error.message

  throw new Error(message)
}
