import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/infrastructure/database/prisma";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 hari
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password wajib diisi.");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
          include: { profile: true },
        });

        if (!user) {
          throw new Error("Email atau password salah.");
        }

        if (user.status !== "ACTIVE") {
          throw new Error(`Akun Anda berstatus ${user.status}. Hubungi Admin.`);
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Email atau password salah.");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.profile?.fullName ?? user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.picture = user.image ?? null;
      }

      if (trigger === "update") {
        if (token.id) {
          const freshUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: {
              role: true,
              email: true,
              profile: {
                select: {
                  fullName: true,
                  avatar: true,
                },
              },
            },
          });

          if (freshUser) {
            token.role = freshUser.role;
            token.email = freshUser.email;
            if (freshUser.profile?.fullName) {
              token.name = freshUser.profile.fullName;
            }
            if (freshUser.profile?.avatar !== undefined) {
              token.picture = freshUser.profile.avatar ?? null;
            }
          }
        }

        if (session) {
          if (typeof session.name === "string") {
            token.name = session.name;
          }
          if (typeof session.email === "string") {
            token.email = session.email;
          }
          if (session.image !== undefined) {
            token.picture = session.image;
          }
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        if (token.name) {
          session.user.name = token.name;
        }
        if (token.email) {
          session.user.email = token.email;
        }
        if (token.picture !== undefined) {
          session.user.image = (token.picture as string | null) ?? null;
        }
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};