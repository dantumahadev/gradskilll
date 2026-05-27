import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json({ error: "Missing signature header" }, { status: 400 });
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error("STRIPE_WEBHOOK_SECRET is not configured in .env");
      return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
    }

    if (!stripe) {
      console.error("Stripe is not configured in this environment.");
      return NextResponse.json({ error: "Stripe client not initialized" }, { status: 500 });
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    console.log(`Received Stripe Webhook Event: ${event.type}`);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as any;
      const metadata = session.metadata;

      if (!metadata) {
        return NextResponse.json({ error: "No metadata found in session" }, { status: 400 });
      }

      if (metadata.type === "TICKET_PURCHASE") {
        const { eventId, participantId } = metadata;
        
        // Generate a random ticket code
        const ticketCode = `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        // Create ticket in DB
        await db.ticket.create({
          data: {
            type: "GENERAL_ADMISSION",
            ticketCode,
            eventId,
            participantId,
          },
        });
        console.log(`Successfully verified check-in ticket: ${ticketCode} for event ${eventId}`);

      } else if (metadata.type === "SPONSORSHIP_BOOKING") {
        const { eventId, sponsorId, tier, price } = metadata;

        // Create sponsorship booking in DB
        await db.sponsorshipBooking.create({
          data: {
            tier,
            cost: parseFloat(price),
            sponsorId,
            eventId,
          },
        });

        // Update event spent/sponsorships total budget
        await db.event.update({
          where: { id: eventId },
          data: {
            spent: { increment: parseFloat(price) },
          },
        });
        console.log(`Successfully booked ${tier} sponsorship for event ${eventId}`);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Internal Webhook Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
