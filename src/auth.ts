import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials"
import { login } from '@/contexts/ServerActions';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: 'Credenciales',
      credentials: {
        initData: { type: "text" },
      },
      async authorize(credentials) {
        const initData = credentials?.initData;
        if (typeof initData !== "string" || !initData.trim()) {
          return null;
        }

        const result = await login(initData);

        if (!result.success || !result.accessToken || !result.userId) {
          throw new Error(result.message || 'Invalid credentials');
        }

        return { id: result.userId, accessToken: result.accessToken };
      }
    })
  ],
  skipCSRFCheck: true as any,
  pages: {
    signIn: "/login",
  },
  callbacks: {

    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = session.user || {};
      (session.user as any).accessToken = token.accessToken;
      session.user.id = token.id as string;
      return session;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60,
    // maxAge: 60,

  },
  trustHost: true,
});
