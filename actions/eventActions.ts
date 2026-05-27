"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth";

// 1. Host New Event Listing
export async function createEvent(formData: {
  title: string;
  date: string;
  type: string;
  budget: number;
  volunteersLimit: number;
  ticketPrice?: number;
  industry: string;
  description: string;
  creatorId: string;
  rolesNeeded: string[];
}) {
  try {
    // Resolve organizer profile ID
    let organizer = await db.organizerProfile.findUnique({
      where: { id: formData.creatorId }
    });

    if (!organizer) {
      organizer = await db.organizerProfile.findUnique({
        where: { userId: formData.creatorId }
      });
    }

    if (!organizer) {
      return { success: false, error: "Organizer profile not found for creator." };
    }

    const event = await db.event.create({
      data: {
        title: formData.title,
        date: new Date(formData.date),
        type: formData.type,
        budget: Number(formData.budget),
        volunteersLimit: Number(formData.volunteersLimit),
        ticketPrice: Number(formData.ticketPrice || 0),
        industry: formData.industry,
        description: formData.description,
        creatorId: organizer.id,
        rolesNeeded: formData.rolesNeeded,
      },
    });
    
    revalidatePath("/dashboard/organizer");
    return { success: true, event };
  } catch (error: any) {
    console.error("Error creating event:", error);
    return { success: false, error: error.message };
  }
}

// 2. Fetch Events Directory with Match Count
export async function getEvents() {
  try {
    return await db.event.findMany({
      include: {
        creator: true,
        tickets: {
          include: {
            participant: true
          }
        },
        applications: true,
        sponsorships: true,
      },
      orderBy: {
        date: "asc",
      },
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
}

// 3. Scan Participant Ticket
export async function verifyTicketCheckIn(ticketCode: string) {
  try {
    const ticket = await db.ticket.findUnique({
      where: { ticketCode },
      include: { participant: true, event: true },
    });

    if (!ticket) {
      return { success: false, message: "Ticket credentials not found." };
    }

    if (ticket.checkedIn) {
      return { success: false, message: "Ticket already validated." };
    }

    const updatedTicket = await db.ticket.update({
      where: { id: ticket.id },
      data: { checkedIn: true },
    });

    return {
      success: true,
      message: `Verified check-in desk for ${ticket.participant.name}.`,
      ticket: updatedTicket,
    };
  } catch (error: any) {
    console.error("Error scanning ticket:", error);
    return { success: false, error: error.message };
  }
}

export async function claimTicketAction(eventId: string) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return { success: false, error: "You must be signed in to claim a ticket." };
    }

    // Resolve participant profile
    const userProfile = await db.user.findUnique({
      where: { id: sessionUser.id },
      include: { participantProfile: true }
    });

    if (!userProfile?.participantProfile) {
      return { success: false, error: "Participant profile not found. Please log in as a Participant." };
    }

    // Check if they already have a ticket for this event
    const existingTicket = await db.ticket.findFirst({
      where: {
        eventId,
        participantId: userProfile.participantProfile.id
      }
    });

    if (existingTicket) {
      return { success: false, error: "You already have a ticket for this event." };
    }

    // Create the ticket
    const ticketCode = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
    const ticket = await db.ticket.create({
      data: {
        ticketCode,
        type: "General Pass",
        eventId,
        participantId: userProfile.participantProfile.id
      }
    });

    revalidatePath("/dashboard");
    return { success: true, ticketCode };
  } catch (error: any) {
    console.error("Error claiming ticket:", error);
    return { success: false, error: error.message };
  }
}
