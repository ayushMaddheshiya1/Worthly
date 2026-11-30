import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb"; // assumes you have a mongodb client helper

export const authOptions = {
  // Use MongoDB to store sessions & users (you can keep your existing collections)
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    // Google OAuth
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    // GitHub OAuth
    GithubProvider({
      clientId: process.env.GITHUB_ID ?? "",
      clientSecret: process.env.GITHUB_SECRET ?? "",
    }),
    // Fallback credentials (email/password) – keep your existing login logic
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Re‑use the existing helper to verify the user
        const { getUsersCollection } = await import("@/lib/db/collections");
        const { verifyPassword } = await import("@/lib/auth/password");
        if (!credentials) return null;
        const users = await getUsersCollection();
        const user = await users.findOne({ email: credentials.email });
        if (!user || !user.passwordHash) return null;
        const isMatch = await verifyPassword(credentials.password, user.passwordHash);
        if (!isMatch) return null;
        // Attach the admin‑allowlist flag for consistency with your custom login route
        const { isExplicitlyInEnvAllowlist } = await import("@/lib/auth/admin-guard");
        const isEnvAdmin = isExplicitlyInEnvAllowlist(user.email);
        const effectiveRole = isEnvAdmin ? "admin" : user.role;
        const effectiveAdminRole = isEnvAdmin ? user.adminRole || "super_admin" : user.adminRole || null;
        return {
          _id: user._id?.toString(),
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: effectiveRole,
          adminRole: effectiveAdminRole,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Persist role & admin flag in the JWT
        token.role = (user as any).role;
        token.adminRole = (user as any).adminRole;
        token.isEnvAdmin = (user as any).isEnvAdmin ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        (session.user as any).adminRole = token.adminRole;
        (session.user as any).isEnvAdmin = token.isEnvAdmin;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    // Use the existing custom sign‑in page if you have one, otherwise fallback to NextAuth UI
    // signIn: "/auth/signin",
  },
};

// Next.js 13 App Router expects GET and POST handlers
export const GET = NextAuth(authOptions);
export const POST = NextAuth(authOptions);
