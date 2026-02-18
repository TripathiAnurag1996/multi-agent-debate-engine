import { redirect } from 'next/navigation';
import { auth } from '@/app/api/auth/[...nextauth]/route';

/**
 * Root Landing Page.
 * Redirects to the dashboard if authenticated, or falls through to 
 * a login/landing state. For MVP, we'll redirect to /login if unauth.
 */
export default async function RootPage() {
  // Bypassing auth check for local testing as requested
  // const session = await auth();

  // if (!session) {
  //   redirect('/login');
  // }

  redirect('/dashboard');
}
