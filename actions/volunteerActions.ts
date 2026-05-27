"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 1. Submit Roster application
export async function applyToEventRoster(params: {
  volunteerId: string;
  eventId: string;
  role: string;
}) {
  try {
    const application = await db.volunteerApplication.create({
      data: {
        volunteerId: params.volunteerId,
        eventId: params.eventId,
        role: params.role,
        status: "PENDING",
      },
    });

    return { success: true, application };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 2. Approve/Reject Application
export async function updateApplicationStatus(id: string, status: "APPROVED" | "REJECTED") {
  try {
    const application = await db.volunteerApplication.update({
      where: { id },
      data: { status },
      include: { volunteer: true, event: true },
    });

    if (status === "APPROVED") {
      // Add a starter task to the event roster automatically
      await db.task.create({
        data: {
          eventId: application.eventId,
          name: `Setup check-in zone for ${application.role}`,
          desc: "Set up banners, test ticket QR scanners, and coordinate participant entry tags.",
          status: "TODO",
          priority: "MED",
          assignedToId: application.volunteerId,
          xp: 25,
        },
      });
    }

    revalidatePath("/dashboard/organizer");
    return { success: true, application };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 3. Update Kanban Task Status (drag-and-drop endpoint)
export async function updateTaskStatus(taskId: string, status: "TODO" | "PROGRESS" | "REVIEW" | "COMPLETED") {
  try {
    const task = await db.task.findUnique({
      where: { id: taskId },
      include: { assignedTo: true },
    });

    if (!task) return { success: false, error: "Task not found." };

    const updatedTask = await db.task.update({
      where: { id: taskId },
      data: { status },
    });

    // Award XP to volunteer if completed
    if (status === "COMPLETED" && task.assignedToId && task.status !== "COMPLETED") {
      await db.volunteerProfile.update({
        where: { id: task.assignedToId },
        data: {
          xp: { increment: task.xp },
          level: Math.floor((task.assignedTo!.xp + task.xp) / 100) + 1, // Simple level up formula
        },
      });
    }

    return { success: true, task: updatedTask };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 4. Bulk Issue Certificates to Checked-in attendees
export async function bulkIssueCertificates(eventId: string, signatory: string, org: string, heading: string, subtext: string) {
  try {
    // Find all checked-in tickets
    const tickets = await db.ticket.findMany({
      where: { eventId, checkedIn: true },
      include: { participant: { include: { user: true } } },
    });

    const issuedCerts = [];
    for (const ticket of tickets) {
      const existing = await db.certificate.findFirst({
        where: { eventId, recipientEmail: ticket.participant.user.email },
      });

      if (!existing) {
        const cert = await db.certificate.create({
          data: {
            certId: `CERT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
            recipientName: ticket.participant.name,
            recipientEmail: ticket.participant.user.email,
            signatory,
            org,
            heading,
            subtext,
            eventId,
          },
        });
        issuedCerts.push(cert);
      }
    }

    revalidatePath("/dashboard/organizer");
    return { success: true, count: issuedCerts.length, certificates: issuedCerts };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
