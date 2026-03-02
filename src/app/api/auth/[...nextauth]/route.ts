import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

/**
 * NextAuth.js v5 Configuration
 * 
 * Supports:
 * - Email/Password via Credentials provider
 * - Google OAuth
 * - JWT sessions with user ID exposure
 */
const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Implementation detail: For MVP, we'll implement a simple
        // Supabase lookup here once the DB layer is ready.
        // For now, returning a mock user for testing.
        if (credentials?.email === "test@xenriq.com" && credentials?.password === process.env.MOCK_USER_PASSWORD) {
          return { id: "1", name: "Test User", email: "test@xenriq.com" };
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    newUser: "/onboarding",
  },
});

export const { GET, POST } = handlers;
export { auth, signIn, signOut };
