import { createOpenAI } from "@ai-sdk/openai";
import { generateText, streamText } from "ai";

// Initialize xAI Grok provider using the OpenAI-compatible standard
const xai = createOpenAI({
  apiKey: process.env.GROK_API_KEY || "",
  baseURL: "https://api.x.ai/v1",
});

// Use Grok-2 model for text completions
const grokModel = xai("grok-2");

/**
 * AI Event Assistant Utilities
 */

// 1. Generate Event Pitch/Description
export async function generateEventDescription(title: string, type: string, targetIndustry: string) {
  const { text } = await generateText({
    model: grokModel,
    prompt: `Generate an engaging, professional, and SEO-optimized event description/pitch for a ${type} titled "${title}" targeting the ${targetIndustry} industry. Highlight registration value, potential activities, and network gains. Keep it clean and structured.`,
  });
  return text;
}

// 2. AI Sponsor Recommendations
export async function getAIsponsorRecommendations(eventDescription: string, sponsorsList: any[]) {
  const { text } = await generateText({
    model: grokModel,
    prompt: `Based on the following event details: "${eventDescription}", analyze this list of available sponsors: ${JSON.stringify(
      sponsorsList
    )}. Determine the top 3 matches. For each match, return a matching score (0-100), logical alignment reason, and suggested sponsorship tier. Format as a clean JSON array.`,
  });
  return JSON.parse(text);
}

// 3. AI Volunteer Matching
export async function matchVolunteersToTasks(taskRequirements: string, volunteerSkills: any[]) {
  const { text } = await generateText({
    model: grokModel,
    prompt: `Given task requirements: "${taskRequirements}", analyze the profiles of these volunteers: ${JSON.stringify(
      volunteerSkills
    )}. Return the best 2 candidates with fit scores, alignment rationale, and list of matched skills. Format as a clean JSON array.`,
  });
  return JSON.parse(text);
}

// 4. Generate AI Schedule Timeline
export async function generateEventSchedule(title: string, date: string, type: string) {
  const { text } = await generateText({
    model: grokModel,
    prompt: `Generate a structured, chronological daily schedule (e.g. 9:00 AM - Keynote, etc.) for a ${type} named "${title}" happening on ${date}. Include segments for networking, main activities, volunteer shifts, sponsor highlights, and wrapping up. Return as a bulleted markdown format.`,
  });
  return text;
}

// 5. Generate AI Analytics Summary
export async function getAnalyticsSummary(metrics: {
  registrationsCount: number;
  revenue: number;
  volunteerCount: number;
  sponsorshipFunds: number;
}) {
  const { text } = await generateText({
    model: grokModel,
    prompt: `Act as a senior analyst. Write a concise executive summary and operational insights report based on these event metrics:
    - Total Registrations: ${metrics.registrationsCount}
    - Total Revenue Secured: $${metrics.revenue}
    - Active Volunteers Roster: ${metrics.volunteerCount}
    - Sponsorship Funding: $${metrics.sponsorshipFunds}
    Focus on conversion highlights, volunteer leverage advice, and sponsor ROI recommendations. Keep it under 200 words.`,
  });
  return text;
}

// 6. Generate AI Certificate Text Stamp
export async function generateCertificateText(name: string, eventTitle: string, achievementType: string) {
  const { text } = await generateText({
    model: grokModel,
    prompt: `Write a elegant, formal one-sentence certification statement for a participant named "${name}" who successfully attended/completed "${eventTitle}". The achievement focus is "${achievementType}". Make it feel prestigious and academic.`,
  });
  return text;
}

// 7. Chatbot Assistant stream response
export async function streamChatbotResponse(chatHistory: { role: "user" | "assistant"; content: string }[]) {
  return streamText({
    model: grokModel,
    system: "You are the EventSphere AI platform assistant. You help event organizers, sponsors, participants, and volunteers resolve scheduling, ticket verification, application tracking, and matching operations on the platform. Provide clear, premium, and concise answers.",
    messages: chatHistory,
  });
}
