import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <SignUp
      appearance={{
        elements: {
          rootBox: 'mx-auto',
          card: 'bg-gray-800 border border-gray-700',
          headerTitle: 'text-white',
          headerSubtitle: 'text-gray-400',
          socialButtonsBlockButton: 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600',
          formFieldLabel: 'text-gray-300',
          formFieldInput: 'bg-gray-700 border-gray-600 text-white',
          footerActionLink: 'text-blue-400 hover:text-blue-300',
        },
      }}
      routing="path"
      path="/signup"
      signInUrl="/login"
      afterSignUpUrl="/dashboard"
    />
  )
}
