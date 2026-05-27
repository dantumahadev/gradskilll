"use server";

import { db } from "@/lib/prisma";
import { hashPassword, verifyPassword, setSessionCookie, deleteSessionCookie, getSessionUser } from "@/lib/auth";
import { Role } from "@prisma/client";

export async function signUpAction(formData: {
  name: string;
  email: string;
  role: string;
  passwordHash: string;
}) {
  try {
    const email = formData.email.trim().toLowerCase();
    const name = formData.name.trim();
    const password = formData.passwordHash;
    const roleString = formData.role.toUpperCase();

    if (!Object.values(Role).includes(roleString as Role)) {
      return { success: false, error: "Invalid role selected." };
    }

    const role = roleString as Role;

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { success: false, error: "An account with this email already exists." };
    }

    // Hash password
    const hashedPassword = hashPassword(password);

    // Create user and profile in a transaction
    const user = await db.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash: hashedPassword,
          role,
        },
      });

      // Create the respective profile based on the role
      if (role === Role.ORGANIZER) {
        await tx.organizerProfile.create({
          data: {
            userId: newUser.id,
            repName: name,
            company: "Ecosystem Partner",
          },
        });
      } else if (role === Role.VOLUNTEER) {
        await tx.volunteerProfile.create({
          data: {
            userId: newUser.id,
            name,
            skills: "Event Logistics, Public Relations",
          },
        });
      } else if (role === Role.SPONSOR) {
        await tx.sponsorProfile.create({
          data: {
            userId: newUser.id,
            company: name,
            industry: "Technology",
            budgetCap: 5000,
            goals: "Brand awareness, Talent scouting",
          },
        });
      } else if (role === Role.PARTICIPANT) {
        await tx.participantProfile.create({
          data: {
            userId: newUser.id,
            name,
          },
        });
      }

      return newUser;
    });

    // Set session cookie
    const sessionUser = {
      id: user.id,
      email: user.email,
      name,
      role: user.role,
    };
    await setSessionCookie(sessionUser);

    return { success: true, user: sessionUser };
  } catch (error: any) {
    console.error("Signup error:", error);
    return { success: false, error: error.message || "Failed to create account." };
  }
}

export async function signInAction(formData: {
  email: string;
  passwordHash: string;
}) {
  try {
    const email = formData.email.trim().toLowerCase();
    const password = formData.passwordHash;

    const user = await db.user.findUnique({
      where: { email },
      include: {
        organizerProfile: true,
        volunteerProfile: true,
        sponsorProfile: true,
        participantProfile: true,
      },
    });

    if (!user || !user.passwordHash) {
      return { success: false, error: "Invalid email or password." };
    }

    const isPasswordCorrect = verifyPassword(password, user.passwordHash);
    if (!isPasswordCorrect) {
      return { success: false, error: "Invalid email or password." };
    }

    // Get the display name from the profile
    let name = "User";
    if (user.role === Role.ORGANIZER && user.organizerProfile) {
      name = user.organizerProfile.repName;
    } else if (user.role === Role.VOLUNTEER && user.volunteerProfile) {
      name = user.volunteerProfile.name;
    } else if (user.role === Role.SPONSOR && user.sponsorProfile) {
      name = user.sponsorProfile.company;
    } else if (user.role === Role.PARTICIPANT && user.participantProfile) {
      name = user.participantProfile.name;
    }

    const sessionUser = {
      id: user.id,
      email: user.email,
      name,
      role: user.role,
    };

    await setSessionCookie(sessionUser);

    return { success: true, user: sessionUser };
  } catch (error: any) {
    console.error("Signin error:", error);
    return { success: false, error: error.message || "Failed to sign in." };
  }
}

export async function logoutAction() {
  try {
    await deleteSessionCookie();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getCurrentUserAction() {
  try {
    const session = await getSessionUser();
    if (!session) return { success: true, user: null };

    // Fetch fresh user details with profiles from DB to verify it exists
    const user = await db.user.findUnique({
      where: { id: session.id },
      include: {
        volunteerProfile: true,
        sponsorProfile: true,
      },
    });

    if (!user) {
      await deleteSessionCookie();
      return { success: true, user: null };
    }

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: session.name,
        role: user.role,
        xp: user.volunteerProfile?.xp,
        level: user.volunteerProfile?.level,
        budgetCap: user.sponsorProfile?.budgetCap,
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
