"use server";

import { db } from "@/lib/prisma";
import { getAIsponsorRecommendations } from "@/lib/ai";
import { revalidatePath } from "next/cache";

// 1. Initiate Sponsorship Booking
export async function bookSponsorship(params: {
  sponsorId: string;
  eventId: string;
  tier: string;
  cost: number;
}) {
  try {
    const booking = await db.sponsorshipBooking.create({
      data: {
        sponsorId: params.sponsorId,
        eventId: params.eventId,
        tier: params.tier,
        cost: Number(params.cost),
      },
    });

    // Update event budget spent or sponsorships sum
    await db.event.update({
      where: { id: params.eventId },
      data: {
        spent: { increment: params.cost },
      },
    });

    revalidatePath("/dashboard/organizer");
    return { success: true, booking };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 2. Fetch AI Recommendations for event
export async function getAISponsorMatches(eventId: string) {
  try {
    const event = await db.event.findUnique({
      where: { id: eventId },
    });

    if (!event) return { success: false, error: "Event not found" };

    const sponsors = await db.sponsorProfile.findMany({
      include: { user: true },
    });

    const formattedSponsors = sponsors.map((s) => ({
      id: s.id,
      companyName: s.company,
      industry: s.industry,
      budgetCap: s.budgetCap,
      goals: s.goals,
    }));

    const matches = await getAIsponsorRecommendations(event.description, formattedSponsors);

    return { success: true, matches };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
