# Product Requirements Document (PRD) - EventSphere AI

## 1. System Overview
EventSphere AI is an operations suite built to handle college hackathons, technical symposiums, and corporate recruitment events. By replacing manual workflows with specialized role modules, AI matching engines, and real-time communication sockets, the platform streamlines the event hosting lifecycle.

---

## 2. Platform Personas & Roster Roles

### A. Event Organizer (Admin)
- **Schedule Listings**: Schedule and manage budget limits, target domains, and volunteer limits.
- **Roster & Staffing**: Approve or deny pending student volunteer requests.
- **Scanning Desk**: Verify participant entry tickets via QR scanning code lookups.
- **Corporate Fundraising**: Match hosted events with sponsors using compatibility scoring.
- **Credential Issuer**: Bulk issue secure, verified certificates to all checked-in attendees.

### B. Student Volunteer (Staff)
- **Role Assignments**: Request roles (e.g. Developer Support, MC) for active events.
- **Gamified Engagement**: Earn experience points (XP), progress through capability levels, and unlock achievement badges as logistics tasks are completed.
- **Kanban Tasks**: Coordinate checking in attendees, setting up staging hubs, and staging hardware.

### C. Corporate Sponsor (Partner)
- **Funding Options**: Book sponsorships through designated tiers (Bronze, Silver, Gold, Platinum).
- **Match Compatibility**: Leverage AI scoring models to find events matching corporate hiring initiatives and target industries.

### D. Attendee Participant (User)
- **Ticket Desk**: Browse available listings and claim entry tickets.
- **Resume & Profile**: Claim digital certificates of participation.

---

## 3. Tech Architecture & Systems Integration

### A. Next.js App Router (Full Stack)
Next.js acts as both the frontend client and backend controller, utilizing Server Actions for direct database writes.

### B. Custom Session Security (JWT sandbox)
Rather than introducing heavy external dependencies, the platform runs a secure, local authentication engine:
- **Hashing**: PBKDF2 cryptography with dynamic salts.
- **JWT Verification**: Base64url signatures parsed and validated inside the Next.js request middleware.

### C. Real-Time Engine (Socket.io)
A WebSocket service handles operational states:
- Emits ticket scan updates.
- Pushes volunteer task progress logs.
- Syncs dashboard metrics in real time.

### D. Stripe Checkout & Fulfillment Webhooks
- **Payment Link Routing**: Instantiates checkout workflows for ticket sales and sponsorship tiers.
- **Fulfillment Hook**: An api route listens for verified Stripe signals to create DB models (Tickets, Sponsor Bookings) upon payment completion.

---

## 4. Data Models & Relationship Map
The Prisma data schema is organized as follows:
- **User**: Base model with credentials and role definitions.
- **Profiles**: One-to-one relations mappings (`OrganizerProfile`, `VolunteerProfile`, `SponsorProfile`, `ParticipantProfile`) containing specialized attributes.
- **Event**: Core operational model linked to tickets, volunteer applications, and sponsorships.
- **Ticket**: Credentials linked to a participant and verified via check-in.
- **VolunteerApplication**: Connects a volunteer to an event.
- **SponsorshipBooking**: Records corporate contributions.
