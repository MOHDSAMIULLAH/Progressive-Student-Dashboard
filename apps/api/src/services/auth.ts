import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { db } from "../db/client.js";
import { users, type User } from "../db/schema.js";
import { HttpError } from "../utils/http.js";
import type { AuthRole } from "../middleware/auth.js";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  createdAt: Date;
};

export const toPublicUser = (user: User): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

export const signAccessToken = (user: PublicUser) => {
  const options: jwt.SignOptions = {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"]
  };

  return jwt.sign(
    {
      email: user.email,
      name: user.name,
      role: user.role
    },
    env.jwtSecret,
    {
      ...options,
      subject: user.id
    }
  );
};

export const registerUser = async (input: {
  name: string;
  email: string;
  password: string;
  role?: AuthRole;
}) => {
  const email = input.email.toLowerCase().trim();
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing) {
    throw new HttpError(409, "An account with that email already exists.");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const [created] = await db
    .insert(users)
    .values({
      name: input.name.trim(),
      email,
      passwordHash,
      role: input.role ?? "student"
    })
    .returning();

  const user = toPublicUser(created);
  return {
    user,
    token: signAccessToken(user)
  };
};

export const loginUser = async (emailInput: string, password: string) => {
  const email = emailInput.toLowerCase().trim();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const publicUser = toPublicUser(user);
  return {
    user: publicUser,
    token: signAccessToken(publicUser)
  };
};

export const getUserById = async (id: string) => {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!user) {
    throw new HttpError(404, "User not found.");
  }
  return toPublicUser(user);
};
