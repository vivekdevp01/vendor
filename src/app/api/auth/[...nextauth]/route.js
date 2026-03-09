import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "text",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const { email, password } = credentials || {};

        if (!email || !password) {
          throw new Error("Email and password are required.");
        }

        let user = null;
        let isAdmin = false;

        // Try fetching from Admin table first
        const adminUser = await prisma.admin.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            password: true,
            forcePasswordChange: true,
          },
        });

        if (adminUser) {
          // Admin found
          user = adminUser;
          isAdmin = true;
        } else {
          // Try fetching from Vendor table
          const vendorUser = await prisma.vendor.findUnique({
            where: { email },
            select: {
              id: true,
              email: true,
              password: true,
              forcePasswordChange: true,
              blocklisted: true,
            },
          });

          if (!vendorUser) {
            throw new Error("User not found.");
          }
          if(vendorUser?.blocklisted){  
            throw new Error("User is blocklisted.");
          }
          user = vendorUser;
          isAdmin = false; // Vendor
        }

        // Validate password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
          throw new Error("Invalid password.");
        }

        // // Check if password reset is required
        // if (user.forcePasswordChange) {
        //   throw new Error("Please reset your password.");
        // }

        // Return user object with role indicator
        console.log({
          id: user.id,
          email: user.email,
          isAdmin,
          forcePasswordChange: user.forcePasswordChange,
          ...(!isAdmin && { blocklisted: user.blocklisted }),
        });
        return {
          id: user.id,
          email: user.email,
          isAdmin,
          forcePasswordChange: user.forcePasswordChange,
          ...(!isAdmin && { blocklisted: user.blocklisted }),
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/login", // Custom login page
  },
  callbacks: {
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.isAdmin = token.isAdmin; // Propagate isAdmin to session
        session.user.forcePasswordChange = token.forcePasswordChange; // Propagate for client-side checks
        if (!session.user.isAdmin) {
          session.user.blocklisted = token.blocklisted;
        }
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.isAdmin = user.isAdmin;
        token.forcePasswordChange = user.forcePasswordChange;
        if (!token.isAdmin) {
          token.blocklisted = user.blocklisted;
        }
      }
      return token;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };