import Link from "next/link"
import SignupForm from "./signup-form"
import GoogleSignInButton from "../login/google-signin-button"

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow dark:bg-zinc-900">
        <h1 className="mb-2 text-2xl font-semibold">Create an account</h1>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Enter your information to get started
        </p>

        <SignupForm />

        <div className="my-6 flex items-center">
          <div className="flex-1 border-t border-gray-300 dark:border-gray-700" />
          <span className="px-4 text-sm text-gray-500 dark:text-gray-400">Or</span>
          <div className="flex-1 border-t border-gray-300 dark:border-gray-700" />
        </div>

        <GoogleSignInButton />

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
