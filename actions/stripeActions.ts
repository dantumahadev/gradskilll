"use server";

import { db } from "@/lib/prisma";
import { createTicketCheckoutSession, createSponsorCheckoutSession } from "@/lib/stripe";
import { getSessionUser } from "@/lib/auth";

export async function purchaseTicketAction(eventId: string, eventName: string, priceInCents: number) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return { success: false, error: "You must be signed in to purchase a ticket." };
    }

    // Resolve event price
    const event = await db.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      return { success: false, error: "Event not found." };
    }

    // Determine secure price from database
    const securePriceInCents = Math.round((event.ticketPrice || 0) * 100);

    // Resolve participant profile
    const userProfile = await db.user.findUnique({
      where: { id: sessionUser.id },
      include: { participantProfile: true }
    });

    if (!userProfile?.participantProfile) {
      return { success: false, error: "Participant profile not found. Please log in as a Participant." };
    }

    const session = await createTicketCheckoutSession({
      eventId,
      eventName: event.title,
      priceInCents: securePriceInCents,
      participantId: userProfile.participantProfile.id,
      participantEmail: sessionUser.email,
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard?status=success`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard?status=cancel`
    });

    return { success: true, url: session.url };
  } catch (error: any) {
    console.error("Stripe Checkout Error:", error);
    return { success: false, error: error.message };
  }
}

export async function bookSponsorshipAction(eventId: string, eventName: string, tier: string, costInDollars: number) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return { success: false, error: "You must be signed in to book a sponsorship." };
    }

    // Resolve sponsor profile
    const userProfile = await db.user.findUnique({
      where: { id: sessionUser.id },
      include: { sponsorProfile: true }
    });

    if (!userProfile?.sponsorProfile) {
      return { success: false, error: "Sponsor profile not found. Please log in as a Sponsor." };
    }

    const session = await createSponsorCheckoutSession({
      eventId,
      eventName,
      sponsorId: userProfile.sponsorProfile.id,
      sponsorEmail: sessionUser.email,
      tier,
      priceInCents: costInDollars * 100,
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard?status=success`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard?status=cancel`
    });

    return { success: true, url: session.url };
  } catch (error: any) {
    console.error("Stripe Sponsorship Checkout Error:", error);
    return { success: false, error: error.message };
  }
}

export async function fulfillMockCheckoutAction(params: {
  type: "TICKET_PURCHASE" | "SPONSORSHIP_BOOKING";
  eventId: string;
  participantId?: string;
  sponsorId?: string;
  tier?: string;
  price?: number;
}) {
  try {
    if (params.type === "TICKET_PURCHASE" && params.participantId) {
      const ticketCode = `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      await db.ticket.create({
        data: {
          type: "GENERAL_ADMISSION",
          ticketCode,
          eventId: params.eventId,
          participantId: params.participantId,
        },
      });
      console.log(`Simulated Fulfill: Created ticket ${ticketCode}`);
      return { success: true, message: `Mock ticket purchase verified. Code: ${ticketCode}` };
    } else if (params.type === "SPONSORSHIP_BOOKING" && params.sponsorId && params.tier && params.price) {
      await db.sponsorshipBooking.create({
        data: {
          tier: params.tier,
          cost: Number(params.price),
          sponsorId: params.sponsorId,
          eventId: params.eventId,
        },
      });
      await db.event.update({
        where: { id: params.eventId },
        data: {
          spent: { increment: Number(params.price) },
        },
      });
      console.log(`Simulated Fulfill: Created sponsorship tier ${params.tier}`);
      return { success: true, message: `Mock sponsorship purchase verified. Tier: ${params.tier}` };
    }
    return { success: false, error: "Invalid simulated parameters." };
  } catch (error: any) {
    console.error("Mock Fulfill Error:", error);
    return { success: false, error: error.message };
  }
}
