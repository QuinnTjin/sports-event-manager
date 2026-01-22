'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAction, ValidationError } from '@/lib/actions'

/**
 * Authentication Server Actions
 * All auth operations happen server-side for security
 */

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

/**
 * Login with email and password
 */
export const login = createAction(async (formData: FormData) => {
  // Parse and validate input
  const rawData = {
    email: formData.get('email'),
    password: formData.get('password'),
  }

  const result = loginSchema.safeParse(rawData)
  if (!result.success) {
    throw new ValidationError(result.error.issues[0].message)
  }

  const { email, password } = result.data

  // Attempt login
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    throw new Error(error.message)
  }

  // Revalidate the layout to update auth state
  revalidatePath('/', 'layout')

  // Redirect to dashboard
  redirect('/dashboard')
})

/**
 * Sign up with email and password
 */
export const signup = createAction(async (formData: FormData) => {
  // Parse and validate input
  const rawData = {
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  }

  const result = signupSchema.safeParse(rawData)
  if (!result.success) {
    throw new ValidationError(result.error.issues[0].message)
  }

  const { email, password } = result.data

  // Create user
  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  })

  if (error) {
    throw new Error(error.message)
  }

  // Revalidate the layout
  revalidatePath('/', 'layout')

  // Redirect to dashboard
  redirect('/dashboard')
})

/**
 * Sign in with Google OAuth
 */
export const signInWithGoogle = createAction(async () => {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  })

  if (error) {
    throw new Error(error.message)
  }

  if (data.url) {
    redirect(data.url)
  }
})

/**
 * Logout current user
 */
export const logout = createAction(async () => {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    throw new Error(error.message)
  }

  // Revalidate the layout
  revalidatePath('/', 'layout')

  // Redirect to login
  redirect('/auth/login')
})
