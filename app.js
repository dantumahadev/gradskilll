/* ==========================================================================
   EVENTOSPHERE APP LOGIC (app.js)
   Production-grade asynchronous database sync & live operations simulation
   ========================================================================== */

// Global State Object
let appState = {};

// Default initial database records
const defaultState = {
  session: null, // Tracks logged-in user profile { name, email, role }
  users: [
    { name: "Dr. Sarah Jenkins", email: "dean@college.edu", password: "password", role: "organizer" },
    { name: "Alex Rivera", email: "alex@college.edu", password: "password", role: "volunteer" },
    { name: "Marcus Chen", email: "marcus@apex.com", password: "password", role: "sponsor" },
    { name: "Rohan Das", email: "rohan@gmail.com", password: "password", role: "participant" }
  ],
  events: [
    {
      id: "ev-1",
      title: "HackNova 2026",
      date: "2026-06-15",
      type: "Hackathon",
      budget: 8500,
      spent: 4200,
      volunteersLimit: 12,
      hiredCount: 3,
      registrationsCount: 142,
      industry: "Technology",
      description: "A 36-hour developer marathon focused on decentralized applications, AI assistants, and developer productivity tools.",
      rolesNeeded: ["Developer Support", "Logistics Coordinator", "MC / Host"],
      sponsors: [
        { company: "Apex Global Tech", tier: "Gold", funds: 5000 }
      ]
    },
    {
      id: "ev-2",
      title: "UI/UX Creative Jam",
      date: "2026-06-22",
      type: "Workshop",
      budget: 2500,
      spent: 1100,
      volunteersLimit: 6,
      hiredCount: 2,
      registrationsCount: 78,
      industry: "Design",
      description: "Hands-on collaborative workspace where designers craft landing page mockups and accessible design libraries.",
      rolesNeeded: ["Graphic Design Mentor", "Social Media Coordinator"],
      sponsors: []
    },
    {
      id: "ev-3",
      title: "BizTech Incubator",
      date: "2026-07-05",
      type: "Symposium",
      budget: 12000,
      spent: 8000,
      volunteersLimit: 15,
      hiredCount: 4,
      registrationsCount: 210,
      industry: "Business",
      description: "Connecting early-stage college founders with venture capitals, incubation grants, and business developers.",
      rolesNeeded: ["Logistics Coordinator", "Catering Manager"],
      sponsors: [
        { company: "Innova Ventures", tier: "Platinum", funds: 8000 }
      ]
    }
  ],
  volunteers: [
    {
      id: "vol-alex",
      name: "Alex Rivera",
      email: "alex@college.edu",
      skills: "Technical Coding, Event Logistics, Graphic Design, MC / Anchoring",
      xp: 350,
      level: 3,
      badges: ["Code Ninja", "Logistics Guru"],
      applications: [
        { eventId: "ev-1", role: "Developer Support", status: "Approved" },
        { eventId: "ev-2", role: "Graphic Design Mentor", status: "Pending" }
      ]
    },
    {
      id: "vol-2",
      name: "Siddharth Sharma",
      email: "siddharth@college.edu",
      skills: "Event Logistics, Public Relations",
      xp: 120,
      level: 1,
      badges: ["Team Player"],
      applications: [
        { eventId: "ev-1", role: "Logistics Coordinator", status: "Approved" }
      ]
    },
    {
      id: "vol-3",
      name: "Meera Nair",
      email: "meera@college.edu",
      skills: "Social Media, Public Relations",
      xp: 210,
      level: 2,
      badges: ["Creative Voice"],
      applications: [
        { eventId: "ev-2", role: "Social Media Coordinator", status: "Approved" }
      ]
    },
    {
      id: "vol-4",
      name: "Devon Carter",
      email: "devon@college.edu",
      skills: "Technical Coding, MC / Anchoring",
      xp: 90,
      level: 1,
      badges: [],
      applications: [
        { eventId: "ev-3", role: "Logistics Coordinator", status: "Pending" }
      ]
    }
  ],
  sponsors: [
    {
      id: "spon-apex",
      company: "Apex Global Tech",
      email: "marcus@apex.com",
      industry: "Technology",
      budgetCap: 12000,
      rep: "Marcus Chen",
      goals: "Recruiting talent, developer marketing, product demos",
      bookings: [
        { eventId: "ev-1", tier: "Gold", cost: 5000, date: "2026-05-10" }
      ]
    },
    {
      id: "spon-2",
      company: "Innova Ventures",
      email: "jane@innova.com",
      industry: "Business",
      budgetCap: 15000,
      rep: "Jane Foster",
      goals: "Brand awareness, identifying startup founders",
      bookings: [
        { eventId: "ev-3", tier: "Platinum", cost: 8000, date: "2026-05-12" }
      ]
    }
  ],
  participants: [
    { id: "part-1", name: "Rohan Das", email: "rohan@gmail.com", eventId: "ev-1", ticketId: "TKT-38291", type: "General Pass", checkedIn: true },
    { id: "part-2", name: "Sarah Connor", email: "sarah@gmail.com", eventId: "ev-1", ticketId: "TKT-49201", type: "VIP Pass", checkedIn: false },
    { id: "part-3", name: "Kenji Sato", email: "kenji@yahoo.com", eventId: "ev-2", ticketId: "TKT-10829", type: "General Pass", checkedIn: true },
    { id: "part-4", name: "David Miller", email: "david@live.com", eventId: "ev-3", ticketId: "TKT-55421", type: "General Pass", checkedIn: false }
  ],
  tasks: [
    { id: "tsk-1", eventId: "ev-1", name: "Deploy GitHub Classroom Repos", desc: "Set up target repositories and templates for hackathon squads.", status: "progress", priority: "high", xp: 50 },
    { id: "tsk-2", eventId: "ev-1", name: "Print Registration Signages", desc: "Design and print arrows, counter labels, and sponsor banner placements.", status: "todo", priority: "med", xp: 40 },
    { id: "tsk-3", eventId: "ev-1", name: "Coordinate Catering Deliveries", desc: "Ensure food partners deliver lunches and midnight snacks on time.", status: "todo", priority: "high", xp: 50 },
    { id: "tsk-4", eventId: "ev-1", name: "Confirm Sponsor Keynotes", desc: "Validate speech schedules with representatives from Apex Global Tech.", status: "review", priority: "low", xp: 30 },
    { id: "tsk-5", eventId: "ev-2", name: "Install Design Workshop Licenses", desc: "Distribute access codes for design workspaces to attendees.", status: "todo", priority: "med", xp: 40 },
    { id: "tsk-6", eventId: "ev-2", name: "Upload Social Media Slides", desc: "Broadcast opening updates to Twitter and Instagram profiles.", status: "completed", priority: "low", xp: 30 },
    { id: "tsk-7", eventId: "ev-3", name: "Arrange VC Lounge Seating", desc: "Coordinate setup for corporate panel pitch sessions.", status: "progress", priority: "high", xp: 50 }
  ],
  certificates: [
    { id: "cert-1", recipientName: "Rohan Das", recipientEmail: "rohan@gmail.com", eventId: "ev-1", eventName: "HackNova 2026", issueDate: "2026-05-20", signatory: "Dr. Sarah Jenkins, Dean", org: "Eventosphere Academic Board", certId: "CERT-E192837B" },
    { id: "cert-2", recipientName: "Kenji Sato", recipientEmail: "kenji@yahoo.com", eventId: "ev-2", eventName: "UI/UX Creative Jam", issueDate: "2026-05-22", signatory: "Dr. Sarah Jenkins, Dean", org: "Eventosphere Academic Board", certId: "CERT-E982736C" }
  ],
  broadcasts: [
    { id: "bc-1", target: "all", title: "Registration Open!", body: "Welcome to Eventosphere! Registrations are now open for HackNova 2026 and UI/UX Jam.", date: "2026-05-25" }
  ],
  chatMessages: [
    { contactId: "ev-1", sender: "organizer", text: "Hi Marcus, we are coordinating the sponsor booths. Your tier includes a premium 10x10 booth near the entrance.", timestamp: "2026-05-24T10:15:00Z" },
    { contactId: "ev-1", sender: "sponsor", text: "Sounds great! Do we have electricity hooks and monitor mounts provided at the table?", timestamp: "2026-05-24T10:20:00Z" }
  ],
  myTickets: [
    { eventId: "ev-1", title: "HackNova 2026", date: "2026-06-15", ticketId: "TKT-38291", type: "General Pass" }
  ],
  myConnects: [
    { id: "peer-2", name: "Jane Smith", skills: "UI/UX Design, Webflow", connected: true }
  ],
  feedbacks: [],
  activityLogs: [
    { time: "17:35:10", tag: "SYS", msg: "Database synchronization initialized successfully.", level: "info" },
    { time: "17:35:12", tag: "NET", msg: "Polling SSE channel active on port 8000.", level: "info" }
  ]
};

// Peer database for matchmaking
const peersData = [
  { id: "peer-1", name: "Dinesh Kumar", skills: "React, Firebase", interests: "Technology" },
  { id: "peer-2", name: "Jane Smith", skills: "UI/UX Design, Webflow", interests: "Design" },
  { id: "peer-3", name: "Arjun Verma", skills: "Pitch Decks, Finance", interests: "Business" },
  { id: "peer-4", name: "Aria Sterling", skills: "iOS Dev, Swift", interests: "Technology" },
  { id: "peer-5", name: "Carlos Santana", skills: "Figma, Interaction Design", interests: "Design" }
];

// Registry of random registrants for simulation engine
const namePool = [
  "Emily Watson", "Nikhil Sen", "Zoe Miller", "Aarav Gupta", "Sophia Lopez",
  "Rui Chen", "Liam Johnson", "Ananya Rao", "Mateo Silva", "Chloe Dubois"
];

// App Navigation & Instances
let currentRole = "";
let currentSubTab = "";
let chartInstances = {};
let activeChatContact = null;
let simulatedUsersCount = 1348;

// ==========================================
// ASYNC DB SIMULATOR CLIENT
// ==========================================
const db = {
  async connect() {
    return new Promise((resolve) => {
      setTimeout(() => {
        loadAppState();
        resolve(true);
      }, 500);
    });
  },
  async query(action, payload) {
    document.getElementById("loading-overlay").classList.remove("hidden");
    const delay = 300 + Math.random() * 400; // Simulated latency
    document.getElementById("db-latency-display").textContent = `${Math.round(delay)}ms`;
    
    return new Promise((resolve) => {
      setTimeout(() => {
        document.getElementById("loading-overlay").classList.add("hidden");
        const result = action(payload);
        saveAppState();
        resolve(result);
      }, delay);
    });
  }
};

// Initialize Application on Load
window.addEventListener("DOMContentLoaded", async () => {
  await db.connect();
  updateLandingStats();
  drawDefaultCertPreview();
  
  // Verify session state
  if (appState.session) {
    bootDashboard(appState.session.role);
  } else {
    showAuthGateway();
  }
  
  // Launch Real-Time Simulation Interval
  setInterval(runSimulationTick, 40000); // Trigger live event every 40s
});

// Load/Save functions
function loadAppState() {
  const cached = localStorage.getItem("eventosphere_state");
  if (cached) {
    try {
      appState = JSON.parse(cached);
      // Ensure logs array exists
      if (!appState.activityLogs) appState.activityLogs = [...defaultState.activityLogs];
      if (!appState.users) appState.users = [...defaultState.users];
    } catch (e) {
      appState = { ...defaultState };
    }
  } else {
    appState = { ...defaultState };
  }
}

function saveAppState() {
  localStorage.setItem("eventosphere_state", JSON.stringify(appState));
  updateLandingStats();
}

function resetAppData() {
  if (confirm("Are you sure you want to reset the ecosystem simulation data to defaults?")) {
    localStorage.removeItem("eventosphere_state");
    showToast("Ecosystem data reset successful", "success");
    location.reload();
  }
}

function addLogEntry(tag, msg, level = "info") {
  const now = new Date();
  const timeStr = now.toTimeString().split(" ")[0];
  appState.activityLogs.unshift({ time: timeStr, tag, msg, level });
  if (appState.activityLogs.length > 50) {
    appState.activityLogs.pop();
  }
}

function updateLandingStats() {
  // Update Landing page numbers if they exist
  const countEvents = document.getElementById("stat-events-count");
  if (countEvents) countEvents.textContent = appState.events.length + "+";
  
  const countVols = document.getElementById("stat-volunteers-count");
  if (countVols) countVols.textContent = appState.volunteers.length + "+";
  
  const countSpons = document.getElementById("stat-sponsorships-count");
  if (countSpons) {
    let totalFunds = 0;
    appState.events.forEach(e => {
      if (e.sponsors) {
        e.sponsors.forEach(s => totalFunds += s.funds);
      }
    });
    countSpons.textContent = "$" + (totalFunds / 1000).toFixed(1) + "K";
  }
  
  const countTickets = document.getElementById("stat-tickets-count");
  if (countTickets) countTickets.textContent = appState.participants.length + "+";
}

// Custom Premium Toast
function showToast(message, type = "info") {
  const toast = document.getElementById("toast");
  const msgText = document.getElementById("toast-message");
  const icon = document.getElementById("toast-icon");
  
  msgText.textContent = message;
  toast.className = `toast ${type}`;
  
  // Set matching icon
  if (type === "success") {
    icon.className = "fa-solid fa-circle-check";
  } else if (type === "warning") {
    icon.className = "fa-solid fa-triangle-exclamation";
  } else if (type === "danger") {
    icon.className = "fa-solid fa-circle-xmark";
  } else {
    icon.className = "fa-solid fa-circle-info";
  }
  
  toast.classList.remove("hidden");
  setTimeout(() => {
    toast.classList.add("hidden");
  }, 4000);
}

// ==========================================
// AUTHENTICATION CONTROLLERS
// ==========================================
function showAuthGateway() {
  document.getElementById("auth-page").classList.remove("hidden");
  document.getElementById("dashboard-shell").classList.add("hidden");
}

function toggleAuthMode(mode) {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const tabLogin = document.getElementById("auth-tab-login");
  const tabRegister = document.getElementById("auth-tab-register");
  
  if (mode === "login") {
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    tabLogin.className = "auth-tabactive";
    tabRegister.className = "";
  } else {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    tabLogin.className = "";
    tabRegister.className = "auth-tabactive";
  }
}

async function handleAuthSubmit(event, mode) {
  event.preventDefault();
  
  if (mode === "login") {
    const email = document.getElementById("login-email").value.trim();
    const pass = document.getElementById("login-password").value;
    
    // Simulate database lookup
    const user = await db.query(() => {
      return appState.users.find(u => u.email === email && u.password === pass);
    });
    
    if (user) {
      appState.session = { name: user.name, email: user.email, role: user.role };
      saveAppState();
      showToast(`Welcome back, ${user.name}!`, "success");
      bootDashboard(user.role);
    } else {
      showToast("Authentication Failed: Invalid credentials.", "danger");
    }
  } else {
    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const role = document.getElementById("reg-role").value;
    const pass = document.getElementById("reg-password").value;
    
    if (!name || !email || !pass) {
      showToast("Please fill out all registration fields.", "warning");
      return;
    }
    
    // Check if user already exists
    const exists = appState.users.some(u => u.email === email);
    if (exists) {
      showToast("Account already exists under this email.", "warning");
      return;
    }
    
    await db.query(() => {
      // Add user credentials
      appState.users.push({ name, email, password: pass, role });
      
      // Auto populate relative role profile if missing
      if (role === "volunteer") {
        appState.volunteers.push({
          id: "vol-" + Math.random().toString(36).substring(2, 6),
          name: name,
          email: email,
          skills: "Logistics Coordinator, Public Relations",
          xp: 0,
          level: 1,
          badges: [],
          applications: []
        });
      } else if (role === "sponsor") {
        appState.sponsors.push({
          id: "spon-" + Math.random().toString(36).substring(2, 6),
          company: name,
          email: email,
          industry: "Technology",
          budgetCap: 5000,
          rep: name,
          goals: "Brand awareness, Talent scouting",
          bookings: []
        });
      }
      
      appState.session = { name, email, role };
    });
    
    showToast(`Roster Profile Created successfully!`, "success");
    bootDashboard(role);
  }
}

// Fast access for testing bypasses
async function triggerQuickAuth(role) {
  const credentials = {
    organizer: { email: "dean@college.edu", password: "password" },
    volunteer: { email: "alex@college.edu", password: "password" },
    sponsor: { email: "marcus@apex.com", password: "password" },
    participant: { email: "rohan@gmail.com", password: "password" }
  };
  
  document.getElementById("login-email").value = credentials[role].email;
  document.getElementById("login-password").value = credentials[role].password;
  
  // Submit programmatically
  const mockEvent = { preventDefault: () => {} };
  await handleAuthSubmit(mockEvent, "login");
}

function handleLogout() {
  db.query(() => {
    appState.session = null;
    activeChatContact = null;
  }).then(() => {
    showToast("Secure session logged out.", "info");
    // Show login page
    showAuthGateway();
  });
}

// ==========================================
// OUTLET ROUTING
// ==========================================
function bootDashboard(role) {
  currentRole = role;
  
  document.getElementById("auth-page").classList.add("hidden");
  document.getElementById("dashboard-shell").classList.remove("hidden");
  
  // Clean header items
  document.getElementById("volunteer-xp-bar").classList.add("hidden");
  document.getElementById("sponsor-budget-info").classList.add("hidden");
  
  // Update sidebar profile card
  const sidebarRoleName = document.getElementById("sidebar-role-name");
  const sidebarRoleTitle = document.getElementById("sidebar-role-title");
  const sidebarAvatar = document.getElementById("sidebar-avatar");
  const sessionUser = appState.session;
  
  sidebarRoleName.textContent = sessionUser.name;
  
  if (role === "organizer") {
    sidebarRoleTitle.textContent = "Chief Event Planner";
    sidebarAvatar.innerHTML = '<i class="fa-solid fa-users-gear"></i>';
    sidebarAvatar.style.background = "var(--primary)";
  } else if (role === "volunteer") {
    const vol = getMyVolunteerProfile();
    sidebarRoleTitle.textContent = `Staff (Level ${vol.level})`;
    sidebarAvatar.innerHTML = '<i class="fa-solid fa-user-graduate"></i>';
    sidebarAvatar.style.background = "var(--accent)";
    
    document.getElementById("volunteer-xp-bar").classList.remove("hidden");
    document.getElementById("vol-xp-val").textContent = vol.xp;
  } else if (role === "sponsor") {
    const spon = getMySponsorProfile();
    sidebarRoleTitle.textContent = `${spon.rep} (Sponsor)`;
    sidebarAvatar.innerHTML = '<i class="fa-solid fa-handshake-angle"></i>';
    sidebarAvatar.style.background = "var(--highlight)";
    
    document.getElementById("sponsor-budget-info").classList.remove("hidden");
    document.getElementById("spon-budget-val").textContent = "$" + spon.budgetCap.toLocaleString();
  } else if (role === "participant") {
    sidebarRoleTitle.textContent = "Verified Participant";
    sidebarAvatar.innerHTML = '<i class="fa-solid fa-ticket"></i>';
    sidebarAvatar.style.background = "var(--success)";
  }
  
  renderSidebarMenu(role);
  
  // Default views router
  const defaults = {
    organizer: "org-overview",
    volunteer: "vol-profile",
    sponsor: "spon-profile",
    participant: "part-browse"
  };
  
  switchSubTab(defaults[role]);
}

function renderSidebarMenu(role) {
  const container = document.getElementById("sidebar-menu");
  container.innerHTML = "";
  
  const menus = {
    organizer: [
      { id: "org-overview", label: "Overview Metrics", icon: "fa-solid fa-chart-line" },
      { id: "org-events", label: "Manage Events", icon: "fa-solid fa-calendar-days" },
      { id: "org-registrations", label: "Registrations & QR", icon: "fa-solid fa-qrcode" },
      { id: "org-volunteers", label: "Volunteer Hiring", icon: "fa-solid fa-hands-helping" },
      { id: "org-sponsors", label: "Sponsor Matching", icon: "fa-solid fa-handshake" },
      { id: "org-certificates", label: "Certificates Hub", icon: "fa-solid fa-stamp" },
      { id: "org-communication", label: "Communications", icon: "fa-solid fa-paper-plane" }
    ],
    volunteer: [
      { id: "vol-profile", label: "My Profile & Badges", icon: "fa-solid fa-id-badge" },
      { id: "vol-tasks", label: "Kanban Task Board", icon: "fa-solid fa-list-check" },
      { id: "vol-apply", label: "Apply to Events", icon: "fa-solid fa-magnifying-glass" },
      { id: "vol-leaderboard", label: "Leaderboards", icon: "fa-solid fa-trophy" }
    ],
    sponsor: [
      { id: "spon-profile", label: "Sponsor Matcher", icon: "fa-solid fa-network-wired" },
      { id: "spon-bookings", label: "My Partnerships", icon: "fa-solid fa-file-contract" },
      { id: "spon-roi", label: "ROI Analytics", icon: "fa-solid fa-chart-pie" },
      { id: "spon-messages", label: "Organizer Chat", icon: "fa-solid fa-message" }
    ],
    participant: [
      { id: "part-browse", label: "Browse Events", icon: "fa-solid fa-calendar-plus" },
      { id: "part-tickets", label: "My Tickets & QR", icon: "fa-solid fa-ticket-simple" },
      { id: "part-networking", label: "Peer Networking", icon: "fa-solid fa-people-arrows" },
      { id: "part-certificates", label: "My Certificates", icon: "fa-solid fa-award" },
      { id: "part-updates", label: "Alerts & Feedback", icon: "fa-solid fa-bullhorn" }
    ]
  };
  
  menus[role].forEach(item => {
    const link = document.createElement("a");
    link.id = `nav-${item.id}`;
    link.innerHTML = `<i class="${item.icon}"></i> <span>${item.label}</span>`;
    link.addEventListener("click", () => switchSubTab(item.id));
    container.appendChild(link);
  });
}

function switchSubTab(tabId) {
  // Hide active views
  document.querySelectorAll(".subview").forEach(v => v.classList.add("hidden"));
  document.querySelectorAll(".sidebar-nav a").forEach(l => l.classList.remove("active"));
  
  const activeView = document.getElementById(tabId);
  if (activeView) activeView.classList.remove("hidden");
  
  const activeLink = document.getElementById(`nav-${tabId}`);
  if (activeLink) activeLink.classList.add("active");
  
  currentSubTab = tabId;
  
  // Set header titles
  const title = document.getElementById("dashboard-active-title");
  const subtitle = document.getElementById("dashboard-active-subtitle");
  
  const headers = {
    "org-overview": { title: "Overview Analytics", sub: "Global performance tracking & funds allocations" },
    "org-events": { title: "Manage Hosted Events", sub: "Add events and coordinate administrative functions" },
    "org-registrations": { title: "Registrations Check-in Desk", sub: "Scan tickets to verify participant check-ins" },
    "org-volunteers": { title: "Volunteer Hiring Hub", sub: "Review applications and accept helper personnel" },
    "org-sponsors": { title: "Sponsorship Tier Matcher", sub: "Analyze corporate fits for active events" },
    "org-certificates": { title: "Canvas Certificates Issuer", sub: "Publish secured credential awards" },
    "org-communication": { title: "Ecosystem Communication Hub", sub: "Broadcast announcement alerts to participants/crew" },
    
    "vol-profile": { title: "Volunteer Profile & Badges", sub: "Experience stats, tags, and badge listings" },
    "vol-tasks": { title: "Logistics Kanban Allocator", sub: "Drag tasks to complete logistics responsibilities" },
    "vol-apply": { title: "Recruitment Campaigns", sub: "Apply for support duties on regional college events" },
    "vol-leaderboard": { title: "Staff Leaderboards", sub: "Ecosystem ranks based on performance points" },
    
    "spon-profile": { title: "Sponsorship Compatibility Matcher", sub: "Find high-match college events to back" },
    "spon-bookings": { title: "My Sponsorship Commitments", sub: "Booked tiers, receipts, and contractual records" },
    "spon-roi": { title: "Sponsor Brand ROI Analytics", sub: "Estimations of reach, conversions, and impact metrics" },
    "spon-messages": { title: "Organizer Chat Portal", sub: "Secure messaging logs with Chief Event Planners" },
    
    "part-browse": { title: "Discover College Events", sub: "Find workshops, hackathons, and symposiums" },
    "part-tickets": { title: "My Tickets & Entry Codes", sub: "Keep tickets safe for entry scanning desk check-ins" },
    "part-networking": { title: "Peer Matchmaking Hub", sub: "Connect with attendee peers to build hacking teams" },
    "part-certificates": { title: "My Verified Certificates", sub: "Claim academic accomplishments and export images" },
    "part-updates": { title: "Alerts & Event Feedback", sub: "Live bulletins and session reviews" }
  };
  
  if (headers[tabId]) {
    title.textContent = headers[tabId].title;
    subtitle.textContent = headers[tabId].sub;
  }
  
  loadSubTabDetails(tabId);
}

function loadSubTabDetails(tabId) {
  switch (tabId) {
    case "org-overview":
      renderOrgOverview();
      break;
    case "org-events":
      renderOrgEventsDirectory();
      break;
    case "org-registrations":
      renderOrgRegistrationsTable();
      break;
    case "org-volunteers":
      renderOrgVolunteerHiring();
      break;
    case "org-sponsors":
      renderOrgSponsorsMatcher();
      break;
    case "org-certificates":
      renderOrgCertificatesIssuer();
      break;
    case "org-communication":
      renderOrgCommunicationHub();
      break;
      
    case "vol-profile":
      renderVolProfile();
      break;
    case "vol-tasks":
      renderKanbanBoard();
      break;
    case "vol-apply":
      renderVolBrowseEvents();
      break;
    case "vol-leaderboard":
      renderVolLeaderboards();
      break;
      
    case "spon-profile":
      renderSponsorMatcherProfile();
      break;
    case "spon-bookings":
      renderSponsorBookingsTable();
      break;
    case "spon-roi":
      renderSponsorRoiCharts();
      break;
    case "spon-messages":
      renderSponsorChatPortal();
      break;
      
    case "part-browse":
      renderPartEventsCatalog();
      break;
    case "part-tickets":
      renderPartTicketsGrid();
      break;
    case "part-networking":
      renderPartNetworkingHub();
      break;
    case "part-certificates":
      renderPartCertificatesLedger();
      break;
    case "part-updates":
      renderPartUpdatesAndFeedback();
      break;
  }
}

// Helpers to get active session profiles
function getMyVolunteerProfile() {
  const sessionEmail = appState.session ? appState.session.email : "";
  let vol = appState.volunteers.find(v => v.email === sessionEmail);
  if (!vol) vol = appState.volunteers[0]; // fallback
  return vol;
}

function getMySponsorProfile() {
  const sessionEmail = appState.session ? appState.session.email : "";
  let spon = appState.sponsors.find(s => s.email === sessionEmail);
  if (!spon) spon = appState.sponsors[0]; // fallback
  return spon;
}


// ==========================================
// ORGANIZER BACKEND CONTROLLERS
// ==========================================
function renderOrgOverview() {
  // Show skeleton loading indicator during sync
  const chartsWrapper = document.getElementById("org-overview-charts-wrapper");
  const skeleton = document.getElementById("org-overview-skeleton");
  
  if (chartsWrapper && skeleton) {
    skeleton.classList.remove("hidden");
    chartsWrapper.classList.add("hidden");
    
    setTimeout(() => {
      skeleton.classList.add("hidden");
      chartsWrapper.classList.remove("hidden");
      renderOrgCharts();
    }, 450);
  }
  
  const totalEvents = appState.events.length;
  const totalRegs = appState.participants.length;
  const hiredVolunteers = appState.volunteers.filter(v => 
    v.applications.some(a => a.status === "Approved")
  ).length;
  
  let totalSponsorshipFunds = 0;
  appState.events.forEach(e => {
    if (e.sponsors) {
      e.sponsors.forEach(s => totalSponsorshipFunds += s.funds);
    }
  });
  
  document.getElementById("org-stat-total-events").textContent = totalEvents;
  document.getElementById("org-stat-total-regs").textContent = totalRegs;
  document.getElementById("org-stat-total-vols").textContent = hiredVolunteers;
  document.getElementById("org-stat-total-funds").textContent = "$" + totalSponsorshipFunds.toLocaleString();
  
  const tableBody = document.getElementById("org-overview-events-table");
  tableBody.innerHTML = "";
  
  appState.events.forEach(e => {
    const regsCount = appState.participants.filter(p => p.eventId === e.id).length;
    const row = document.createElement("tr");
    
    const eventDate = new Date(e.date);
    const today = new Date();
    let statusHTML = '<span class="status-pill info"><span class="status-dot"></span>Upcoming</span>';
    if (eventDate < today) {
      statusHTML = '<span class="status-pill success"><span class="status-dot"></span>Completed</span>';
    }
    
    row.innerHTML = `
      <td><strong>${e.title}</strong></td>
      <td>${e.date}</td>
      <td>${e.type}</td>
      <td>$${e.budget.toLocaleString()}</td>
      <td>${e.volunteersLimit} Needed</td>
      <td>${regsCount} Attending</td>
      <td>${statusHTML}</td>
    `;
    tableBody.appendChild(row);
  });
}

function renderOrgCharts() {
  if (chartInstances["org-budget"]) chartInstances["org-budget"].destroy();
  if (chartInstances["org-sponsor"]) chartInstances["org-sponsor"].destroy();
  
  const labels = appState.events.map(e => e.title);
  const budgets = appState.events.map(e => e.budget);
  const spent = appState.events.map(e => e.spent);
  
  const ctxBudget = document.getElementById("org-budget-chart").getContext("2d");
  chartInstances["org-budget"] = new Chart(ctxBudget, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Allocated Budget ($)',
          data: budgets,
          backgroundColor: 'rgba(99, 102, 241, 0.45)',
          borderColor: '#6366f1',
          borderWidth: 1.5,
          borderRadius: 6
        },
        {
          label: 'Spent Budget ($)',
          data: spent,
          backgroundColor: 'rgba(239, 68, 68, 0.45)',
          borderColor: '#ef4444',
          borderWidth: 1.5,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { color: '#9ca3af', font: { family: 'Inter' } } },
        x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { family: 'Inter' } } }
      },
      plugins: { legend: { labels: { color: '#f3f4f6', font: { family: 'Outfit', weight: '600' } } } }
    }
  });
  
  let gold = 0, silver = 0, bronze = 0, plat = 0;
  appState.events.forEach(e => {
    if (e.sponsors) {
      e.sponsors.forEach(s => {
        if (s.tier.toLowerCase() === 'gold') gold += s.funds;
        else if (s.tier.toLowerCase() === 'silver') silver += s.funds;
        else if (s.tier.toLowerCase() === 'bronze') bronze += s.funds;
        else plat += s.funds;
      });
    }
  });
  
  const ctxSponsor = document.getElementById("org-sponsor-chart").getContext("2d");
  chartInstances["org-sponsor"] = new Chart(ctxSponsor, {
    type: 'doughnut',
    data: {
      labels: ['Gold', 'Silver', 'Bronze', 'Platinum'],
      datasets: [{
        data: [gold, silver, bronze, plat],
        backgroundColor: [
          'rgba(245, 158, 11, 0.55)',
          'rgba(156, 163, 175, 0.55)',
          'rgba(180, 83, 9, 0.55)',
          'rgba(6, 182, 212, 0.55)'
        ],
        borderColor: ['#f59e0b', '#9ca3af', '#b45309', '#06b6d4'],
        borderWidth: 1.5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { color: '#f3f4f6', font: { family: 'Inter' } } }
      }
    }
  });
}

function renderOrgEventsDirectory() {
  const container = document.getElementById("org-events-cards");
  container.innerHTML = "";
  
  appState.events.forEach(e => {
    const staff = appState.volunteers.filter(v => 
      v.applications.some(a => a.eventId === e.id && a.status === "Approved")
    ).length;
    const regs = appState.participants.filter(p => p.eventId === e.id).length;
    
    const card = document.createElement("div");
    card.className = "org-event-card";
    card.innerHTML = `
      <div class="event-card-details">
        <h5>${e.title}</h5>
        <div class="event-card-meta">
          <span><i class="fa-regular fa-calendar"></i> ${e.date}</span>
          <span><i class="fa-solid fa-tag"></i> ${e.type}</span>
          <span><i class="fa-solid fa-briefcase"></i> ${e.industry}</span>
        </div>
      </div>
      <div class="event-card-stats">
        <div>
          <span class="event-card-stat-val">${regs}</span>
          <span class="event-card-stat-lbl">Registered</span>
        </div>
        <div>
          <span class="event-card-stat-val">${staff} / ${e.volunteersLimit}</span>
          <span class="event-card-stat-lbl">Staff</span>
        </div>
        <div>
          <span class="event-card-stat-val">$${e.budget.toLocaleString()}</span>
          <span class="event-card-stat-lbl">Budget</span>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

async function handleCreateEvent(event) {
  event.preventDefault();
  
  const title = document.getElementById("event-title").value;
  const date = document.getElementById("event-date").value;
  const type = document.getElementById("event-type").value;
  const budget = parseFloat(document.getElementById("event-budget").value);
  const vols = parseInt(document.getElementById("event-volunteers-limit").value);
  const industry = document.getElementById("event-industry").value;
  const desc = document.getElementById("event-desc").value;
  
  await db.query(() => {
    const newEv = {
      id: "ev-" + (appState.events.length + 1),
      title, date, type, budget, spent: 0, volunteersLimit: vols, hiredCount: 0,
      registrationsCount: 0, industry,
      description: desc || `${type} centering on ${industry} initiatives.`,
      rolesNeeded: ["Developer Support", "Logistics Coordinator"],
      sponsors: []
    };
    appState.events.push(newEv);
    
    addLogEntry("EVT", `Created new event listing: "${title}"`, "success");
  });
  
  document.getElementById("create-event-form").reset();
  showToast(`Event "${title}" successfully hosted!`, "success");
  renderOrgEventsDirectory();
}

function renderOrgRegistrationsTable() {
  const table = document.getElementById("org-registrations-table-body");
  table.innerHTML = "";
  
  appState.participants.forEach(p => {
    const event = appState.events.find(e => e.id === p.eventId);
    const eventName = event ? event.title : "Unknown Event";
    
    const row = document.createElement("tr");
    let statusPill = "";
    let actionBtn = "";
    
    if (p.checkedIn) {
      statusPill = `<span class="status-pill success"><span class="status-dot"></span>Checked-in</span>`;
      actionBtn = `<button class="btn btn-secondary-outline btn-sm" disabled>Verified</button>`;
    } else {
      statusPill = `<span class="status-pill warning"><span class="status-dot"></span>Pending</span>`;
      actionBtn = `<button class="btn btn-primary btn-sm" onclick="checkInParticipant('${p.id}')">Verify</button>`;
    }
    
    row.innerHTML = `
      <td><strong>${p.name}</strong></td>
      <td>${p.email}</td>
      <td>${eventName}</td>
      <td><code>${p.ticketId}</code></td>
      <td>${p.type}</td>
      <td>${statusPill}</td>
      <td>${actionBtn}</td>
    `;
    table.appendChild(row);
  });
}

async function checkInParticipant(participantId) {
  await db.query(() => {
    const p = appState.participants.find(part => part.id === participantId);
    if (p) {
      p.checkedIn = true;
      addLogEntry("REG", `${p.name} verified check-in for ticket ID ${p.ticketId}`, "success");
    }
  });
  
  showToast(`Registrant checked in!`, "success");
  renderOrgRegistrationsTable();
}

async function simulateTicketScan() {
  const input = document.getElementById("scanner-mock-input");
  const code = input.value.trim();
  
  if (!code) {
    showToast("Please enter a ticket code", "warning");
    return;
  }
  
  const found = await db.query(() => {
    const p = appState.participants.find(part => part.ticketId === code);
    if (p) {
      if (!p.checkedIn) {
        p.checkedIn = true;
        addLogEntry("SCAN", `Entry QR Code "${code}" scanned successfully for ${p.name}.`, "success");
        return { success: true, name: p.name };
      }
      return { success: false, reason: "Already checked in" };
    }
    return null;
  });
  
  if (found) {
    if (found.success) {
      showToast(`Scan Verified! Welcome ${found.name}.`, "success");
      input.value = "";
      renderOrgRegistrationsTable();
    } else {
      showToast(`Ticket already checked in.`, "warning");
    }
  } else {
    showToast(`Invalid Entry Ticket Code.`, "danger");
  }
}

function renderOrgVolunteerHiring() {
  const list = document.getElementById("org-vol-apps-list");
  list.innerHTML = "";
  let pendingCount = 0;
  
  appState.volunteers.forEach(v => {
    v.applications.forEach(app => {
      if (app.status === "Pending") {
        pendingCount++;
        const event = appState.events.find(e => e.id === app.eventId);
        const eventName = event ? event.title : "Unknown Event";
        
        const card = document.createElement("div");
        card.className = "vol-app-card";
        
        const skillsTags = v.skills.split(",").map(s => `<span class="skill-tag">${s.trim()}</span>`).join("");
        
        // Dynamic rating stars based on level
        const levelStars = '<i class="fa-solid fa-star"></i>'.repeat(Math.min(v.level, 5)) + '<i class="fa-regular fa-star"></i>'.repeat(Math.max(5 - v.level, 0));
        
        card.innerHTML = `
          <div class="vol-app-header">
            <h5>${v.name}</h5>
            <span class="vol-app-rating">${levelStars}</span>
          </div>
          <div class="vol-app-skills">${skillsTags}</div>
          <div class="vol-app-footer">
            <div class="vol-app-target">Campaign: <span>${eventName} (${app.role})</span></div>
            <div class="vol-app-actions">
              <button class="btn btn-danger btn-sm" onclick="handleHireVolunteer('${v.id}', '${app.eventId}', false)">Reject</button>
              <button class="btn btn-success btn-sm" onclick="handleHireVolunteer('${v.id}', '${app.eventId}', true)">Hire Staff</button>
            </div>
          </div>
        `;
        list.appendChild(card);
      }
    });
  });
  
  if (pendingCount === 0) {
    list.innerHTML = `
      <div class="panel-action-box">
        <i class="fa-solid fa-clipboard-check" style="font-size: 2rem; color: var(--text-muted); margin-bottom: 8px;"></i>
        <p> Roster applications cleared.</p>
      </div>
    `;
  }
  
  const staffBody = document.getElementById("org-vol-staff-table-body");
  staffBody.innerHTML = "";
  
  appState.volunteers.forEach(v => {
    v.applications.forEach(app => {
      if (app.status === "Approved") {
        const event = appState.events.find(e => e.id === app.eventId);
        const eventName = event ? event.title : "Unknown Event";
        const finished = appState.tasks.filter(t => t.eventId === app.eventId && t.status === "completed").length;
        
        const row = document.createElement("tr");
        row.innerHTML = `
          <td><strong>${v.name}</strong></td>
          <td><span class="skill-tag">${app.role}</span></td>
          <td>${eventName}</td>
          <td>${finished} Completed</td>
          <td><span style="color: var(--warning)"><i class="fa-solid fa-star"></i> Level ${v.level}</span></td>
        `;
        staffBody.appendChild(row);
      }
    });
  });
}

async function handleHireVolunteer(volId, eventId, isApproved) {
  await db.query(() => {
    const vol = appState.volunteers.find(v => v.id === volId);
    if (vol) {
      const app = vol.applications.find(a => a.eventId === eventId);
      if (app) {
        app.status = isApproved ? "Approved" : "Rejected";
        
        if (isApproved) {
          const ev = appState.events.find(e => e.id === eventId);
          if (ev) ev.hiredCount++;
          
          // Setup Kanban operations card allocations
          const extraTasks = [
            { id: "tsk-" + (appState.tasks.length + 1), eventId, name: `Setup badge kiosk for ${app.role}`, desc: "Prepare physical passes and scanning terminals.", status: "todo", priority: "med", xp: 50 },
            { id: "tsk-" + (appState.tasks.length + 2), eventId, name: `Audit venue main power grid`, desc: "Review power extension strips for coding teams.", status: "todo", priority: "high", xp: 50 }
          ];
          appState.tasks = [...appState.tasks, ...extraTasks];
          addLogEntry("STAFF", `Hired logistics volunteer: ${vol.name} for ${ev.title}`, "success");
        }
      }
    }
  });
  
  showToast(isApproved ? "Volunteer hired!" : "Application rejected.", isApproved ? "success" : "info");
  renderOrgVolunteerHiring();
}

function renderOrgSponsorsMatcher() {
  const table = document.getElementById("org-sponsors-match-table");
  table.innerHTML = "";
  
  appState.events.forEach(e => {
    appState.sponsors.forEach(s => {
      const score = calculateMatchScore(e, s);
      const isBooked = s.bookings.some(b => b.eventId === e.id);
      
      const row = document.createElement("tr");
      let status = "";
      let action = "";
      
      if (isBooked) {
        const booking = s.bookings.find(b => b.eventId === e.id);
        status = `<span class="status-pill success"><span class="status-dot"></span>Funded</span>`;
        action = `Commitment: <strong>${booking.tier} ($${booking.cost.toLocaleString()})</strong>`;
      } else {
        status = `<span class="status-pill info"><span class="status-dot"></span>Discovering</span>`;
        action = `<button class="btn btn-accent btn-sm" onclick="simulateSponsorBooking('${s.id}', '${e.id}')">Simulate Booking</button>`;
      }
      
      const matchClass = score >= 80 ? "high" : "medium";
      
      row.innerHTML = `
        <td><strong>${s.company}</strong></td>
        <td><span class="skill-tag">${s.industry}</span></td>
        <td>$${s.budgetCap.toLocaleString()}</td>
        <td>${e.title}</td>
        <td><span class="match-percentage ${matchClass}">${score}% Match</span></td>
        <td>${isBooked ? 'Silver / Gold' : 'Available'}</td>
        <td>${status}</td>
        <td>${action}</td>
      `;
      table.appendChild(row);
    });
  });
}

function calculateMatchScore(event, sponsor) {
  let score = 0;
  if (event.industry.toLowerCase() === sponsor.industry.toLowerCase()) score += 50;
  else score += 15;
  
  if (event.budget <= sponsor.budgetCap) score += 30;
  else if (event.budget * 0.5 <= sponsor.budgetCap) score += 18;
  else score += 8;
  
  const goals = sponsor.goals.toLowerCase();
  const desc = event.description.toLowerCase();
  let matches = 0;
  const keywords = ["hack", "developer", "marketing", "recruit", "design", "tech", "business"];
  keywords.forEach(w => {
    if (goals.includes(w) && desc.includes(w)) matches++;
  });
  score += Math.min(matches * 10, 20);
  return score;
}

async function simulateSponsorBooking(sponsorId, eventId) {
  await db.query(() => {
    const s = appState.sponsors.find(sp => sp.id === sponsorId);
    const e = appState.events.find(ev => ev.id === eventId);
    
    if (s && e) {
      const cost = Math.round(e.budget * 0.5);
      const tier = cost >= 5000 ? "Gold" : "Silver";
      
      s.bookings.push({ eventId, tier, cost, date: new Date().toISOString().split("T")[0] });
      
      if (!e.sponsors) e.sponsors = [];
      e.sponsors.push({ company: s.company, tier, funds: cost });
      e.spent = Math.max(0, e.spent - cost * 0.15); // sponsorship credit offset
      
      addLogEntry("FUND", `${s.company} committed ${tier} level funding ($${cost}) to ${e.title}`, "success");
    }
  });
  
  showToast("Sponsorship booked!", "success");
  confetti({ particleCount: 70, spread: 60, origin: { y: 0.8 } });
  renderOrgSponsorsMatcher();
}

function renderOrgCertificatesIssuer() {
  const select = document.getElementById("cert-target-event");
  select.innerHTML = "";
  
  appState.events.forEach((e, idx) => {
    const opt = document.createElement("option");
    opt.value = e.id;
    opt.textContent = e.title;
    if (idx === 0) opt.selected = true;
    select.appendChild(opt);
  });
  
  loadParticipantsForCert();
}

function loadParticipantsForCert() {
  const evId = document.getElementById("cert-target-event").value;
  const table = document.getElementById("cert-participants-table");
  table.innerHTML = "";
  
  const pool = appState.participants.filter(p => p.eventId === evId);
  pool.forEach(p => {
    const isIssued = appState.certificates.some(c => c.recipientEmail === p.email && c.eventId === evId);
    
    const row = document.createElement("tr");
    let status = "";
    if (isIssued) status = `<span class="status-pill success"><span class="status-dot"></span>Issued</span>`;
    else if (p.checkedIn) status = `<span class="status-pill warning"><span class="status-dot"></span>Ready</span>`;
    else status = `<span class="status-pill danger"><span class="status-dot"></span>Ineligible</span>`;
    
    row.innerHTML = `
      <td><strong>${p.name}</strong></td>
      <td>${p.checkedIn ? 'Yes' : 'No'}</td>
      <td>${p.checkedIn ? 'Verified Desk Check' : 'Absent'}</td>
      <td>${status}</td>
    `;
    table.appendChild(row);
  });
}

function drawDefaultCertPreview() {
  const canvas = document.getElementById("cert-creator-canvas");
  if (!canvas) return;
  
  const heading = document.getElementById("cert-heading").value;
  const subtext = document.getElementById("cert-subtext").value;
  const signatory = document.getElementById("cert-signatory").value;
  const org = document.getElementById("cert-org").value;
  
  drawCertificateOnCanvas(canvas, "Sample Participant", "HackNova 2026", "2026-06-16", signatory, org, heading, subtext, "CERT-PREVIEW");
}

function updateCertCreatorCanvas() {
  drawDefaultCertPreview();
  showToast("Live preview certificate updated", "success");
}

// Crisp High-DPI Drawing Canvas Helper
function drawCertificateOnCanvas(canvas, name, eventName, date, signatory, org, heading, subtext, serial) {
  const ctx = canvas.getContext("2d");
  
  // Set dimensions to double for HD
  const scale = 2;
  const w = 1300;
  const h = 800;
  canvas.width = w;
  canvas.height = h;
  
  // Solid background
  ctx.fillStyle = "#0c0d16";
  ctx.fillRect(0, 0, w, h);
  
  // Drifting glowing backdrop blobs (drawn on canvas)
  ctx.save();
  ctx.globalAlpha = 0.12;
  let gradient = ctx.createRadialGradient(w/2, h/2, 50, w/2, h/2, 450);
  gradient.addColorStop(0, '#6366f1');
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  
  // Intricate elegant borders
  ctx.strokeStyle = "rgba(168, 85, 247, 0.75)";
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  
  ctx.strokeStyle = "rgba(99, 102, 241, 0.4)";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  
  // Corner accents
  ctx.fillStyle = "rgba(6, 182, 212, 0.8)";
  ctx.fillRect(16, 16, 60, 16);
  ctx.fillRect(16, 16, 16, 60);
  ctx.fillRect(w - 76, 16, 60, 16);
  ctx.fillRect(w - 32, 16, 16, 60);
  ctx.fillRect(16, h - 32, 60, 16);
  ctx.fillRect(16, h - 76, 16, 60);
  ctx.fillRect(w - 76, h - 32, 60, 16);
  ctx.fillRect(w - 32, h - 76, 16, 60);
  
  // Title Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#a855f7";
  ctx.font = "bold 44px Outfit";
  ctx.fillText(heading.toUpperCase(), w / 2, 120);
  
  // Conferred Statement
  ctx.fillStyle = "#9ca3af";
  ctx.font = "bold 18px Inter";
  ctx.fillText("THIS OPERATIONAL CREDIT IS PROUDLY CONFERRED UPON", w / 2, 190);
  
  // Recipient Name
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 56px Outfit";
  ctx.fillText(name, w / 2, 280);
  
  // Accent separator lines
  ctx.strokeStyle = "rgba(99, 102, 241, 0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 200, 320);
  ctx.lineTo(w / 2 + 200, 320);
  ctx.stroke();
  
  // Body description text
  ctx.fillStyle = "#e5e7eb";
  ctx.font = "20px Inter";
  const descText = `${subtext} Program event: ${eventName} organized on calendar date ${date}.`;
  wrapText(ctx, descText, w / 2, 380, w - 240, 32);
  
  // Signatures lines & labels
  ctx.fillStyle = "#9ca3af";
  ctx.font = "18px Inter";
  ctx.fillText(signatory, w / 4 + 40, h - 140);
  ctx.fillText(org, (3 * w) / 4 - 40, h - 140);
  
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 4 - 60, h - 165);
  ctx.lineTo(w / 4 + 140, h - 165);
  ctx.moveTo((3 * w) / 4 - 140, h - 165);
  ctx.lineTo((3 * w) / 4 + 60, h - 165);
  ctx.stroke();
  
  ctx.fillStyle = "rgba(168, 85, 247, 0.35)";
  ctx.fillText("AUTHORIZED REPRESENTATIVE", w / 4 + 40, h - 110);
  ctx.fillText("ECOSYSTEM VERIFICATION DESK", (3 * w) / 4 - 40, h - 110);
  
  // Serial code identification bottom
  ctx.fillStyle = "#06b6d4";
  ctx.font = "bold 16px monospace";
  ctx.fillText(`SERIAL HASH IDENTIFIER: ${serial}`, w / 2, h - 60);
  
  // Ornate central seal badge
  ctx.beginPath();
  ctx.arc(w / 2, h - 150, 40, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(245, 158, 11, 0.18)";
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 3;
  ctx.stroke();
  
  ctx.fillStyle = "#f59e0b";
  ctx.font = "28px FontAwesome";
  ctx.fillText("", w / 2, h - 140); // gold star icon
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for(let n = 0; n < words.length; n++) {
    let testLine = line + words[n] + ' ';
    let metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

async function bulkIssueCertificates() {
  const evId = document.getElementById("cert-target-event").value;
  const event = appState.events.find(e => e.id === evId);
  const eventName = event ? event.title : "Unknown Event";
  
  const heading = document.getElementById("cert-heading").value;
  const subtext = document.getElementById("cert-subtext").value;
  const signatory = document.getElementById("cert-signatory").value;
  const org = document.getElementById("cert-org").value;
  
  const list = appState.participants.filter(p => p.eventId === evId && p.checkedIn);
  let count = 0;
  
  await db.query(() => {
    list.forEach(p => {
      const exists = appState.certificates.some(c => c.recipientEmail === p.email && c.eventId === evId);
      if (!exists) {
        const certId = "CERT-" + Math.random().toString(36).substring(2, 10).toUpperCase();
        appState.certificates.push({
          id: "cert-" + (appState.certificates.length + 1),
          recipientName: p.name,
          recipientEmail: p.email,
          eventId: evId,
          eventName,
          issueDate: new Date().toISOString().split("T")[0],
          signatory, org, certId, heading, subtext
        });
        count++;
      }
    });
    
    if (count > 0) {
      addLogEntry("CERT", `Bulk issued ${count} certificates for "${eventName}"`, "success");
    }
  });
  
  if (count > 0) {
    showToast(`Issued ${count} certificates!`, "success");
    confetti({ particleCount: 90, spread: 60, origin: { y: 0.7 } });
    loadParticipantsForCert();
  } else {
    showToast("No new eligible candidates for certificate issuance.", "warning");
  }
}

function renderOrgCommunicationHub() {
  const logs = document.getElementById("broadcast-logs-container");
  logs.innerHTML = "";
  
  appState.broadcasts.forEach(bc => {
    const card = document.createElement("div");
    card.className = "broadcast-log-card";
    
    let scope = "Global Channels";
    if (bc.target === "participants") scope = "Participants Only";
    else if (bc.target === "volunteers") scope = "Roster Volunteers Only";
    
    card.innerHTML = `
      <div class="broadcast-log-header">
        <h5>${bc.title}</h5>
        <span>${bc.date} &bull; Audience: ${scope}</span>
      </div>
      <div class="broadcast-log-body">${bc.body}</div>
    `;
    logs.appendChild(card);
  });
}

async function handleBroadcast(event) {
  event.preventDefault();
  
  const target = document.getElementById("broadcast-target").value;
  const title = document.getElementById("broadcast-title").value;
  const body = document.getElementById("broadcast-body").value;
  
  await db.query(() => {
    appState.broadcasts.unshift({
      id: "bc-" + (appState.broadcasts.length + 1),
      target, title, body, date: new Date().toISOString().split("T")[0]
    });
    
    addLogEntry("BCAST", `Dispatched broadcast announcement: "${title}"`, "info");
  });
  
  document.getElementById("broadcast-form").reset();
  showToast("Broadcast message dispatched!", "success");
  renderOrgCommunicationHub();
}


// ==========================================
// VOLUNTEER INTERACTIVITY LOGIC
// ==========================================
function renderVolProfile() {
  const vol = getMyVolunteerProfile();
  
  document.getElementById("vol-name").value = vol.name;
  document.getElementById("vol-skills").value = vol.skills;
  
  const level = Math.floor(vol.xp / 150) + 1;
  vol.level = level;
  const xpMax = level * 150;
  const xpMin = (level - 1) * 150;
  const pct = Math.min(((vol.xp - xpMin) / 150) * 100, 100);
  
  document.getElementById("vol-xp-label-detailed").textContent = `${vol.xp} / ${xpMax} XP`;
  document.getElementById("vol-xp-progress").style.width = `${pct}%`;
  document.getElementById("vol-rank-label").textContent = `Level ${level} Specialist`;
  
  const wall = document.getElementById("vol-badges-wall");
  wall.innerHTML = "";
  
  const badgeDefinitions = [
    { name: "Code Ninja", icon: "fa-solid fa-code", limit: 100 },
    { name: "Logistics Guru", icon: "fa-solid fa-truck-ramp-box", limit: 200 },
    { name: "Team Player", icon: "fa-solid fa-people-group", limit: 50 },
    { name: "Star Coordinator", icon: "fa-solid fa-crown", limit: 300 }
  ];
  
  badgeDefinitions.forEach(b => {
    const isUnlocked = vol.xp >= b.limit;
    if (isUnlocked && !vol.badges.includes(b.name)) vol.badges.push(b.name);
    
    const div = document.createElement("div");
    div.className = `badge-item ${isUnlocked ? 'unlocked' : ''}`;
    div.innerHTML = `
      <div class="badge-icon-box"><i class="${b.icon}"></i></div>
      <h5>${b.name}</h5>
    `;
    wall.appendChild(div);
  });
  
  const table = document.getElementById("vol-applications-status-body");
  table.innerHTML = "";
  
  vol.applications.forEach(app => {
    const ev = appState.events.find(e => e.id === app.eventId);
    const evName = ev ? ev.title : "Unknown Event";
    
    const row = document.createElement("tr");
    let statusClass = "warning";
    if (app.status === "Approved") statusClass = "success";
    else if (app.status === "Rejected") statusClass = "danger";
    
    row.innerHTML = `
      <td><strong>${evName}</strong></td>
      <td>${app.role}</td>
      <td>${vol.skills.substring(0, 30)}...</td>
      <td><span class="status-pill ${statusClass}"><span class="status-dot"></span>${app.status}</span></td>
    `;
    table.appendChild(row);
  });
}

function saveVolunteerProfile() {
  const vol = getMyVolunteerProfile();
  vol.name = document.getElementById("vol-name").value;
  vol.skills = document.getElementById("vol-skills").value;
  document.getElementById("sidebar-role-name").textContent = vol.name;
  saveAppState();
}

function renderKanbanBoard() {
  const vol = getMyVolunteerProfile();
  const select = document.getElementById("kanban-event-filter");
  
  const myEvents = appState.events.filter(e => 
    vol.applications.some(a => a.eventId === e.id && a.status === "Approved")
  );
  
  const currentVal = select.value;
  select.innerHTML = "";
  
  if (myEvents.length === 0) {
    select.innerHTML = '<option value="">No Active Event Roster</option>';
  } else {
    myEvents.forEach((e, idx) => {
      const opt = document.createElement("option");
      opt.value = e.id;
      opt.textContent = e.title;
      if (currentVal ? currentVal === e.id : idx === 0) opt.selected = true;
      select.appendChild(opt);
    });
  }
  
  const activeEvent = select.value;
  const cols = {
    todo: document.getElementById("tasks-todo"),
    progress: document.getElementById("tasks-progress"),
    review: document.getElementById("tasks-review"),
    completed: document.getElementById("tasks-completed")
  };
  
  Object.keys(cols).forEach(k => {
    cols[k].innerHTML = "";
    document.getElementById(`count-${k}`).textContent = "0";
  });
  
  if (!activeEvent) {
    Object.keys(cols).forEach(k => {
      cols[k].innerHTML = `<div style="text-align:center; color:var(--text-muted); font-size:0.8rem; padding: 24px;">Join a staff roster to load Kanban duties.</div>`;
    });
    return;
  }
  
  const list = appState.tasks.filter(t => t.eventId === activeEvent);
  const counts = { todo: 0, progress: 0, review: 0, completed: 0 };
  
  list.forEach(t => {
    const card = document.createElement("div");
    card.className = "kanban-card";
    card.draggable = true;
    card.id = `tsk-card-${t.id}`;
    card.addEventListener("dragstart", (e) => handleDragStart(e, t.id));
    
    let prioClass = "low";
    if (t.priority === "high") prioClass = "high";
    else if (t.priority === "med") prioClass = "med";
    
    card.innerHTML = `
      <div class="kanban-card-header">
        <span class="task-priority-dot ${prioClass}"></span>
        <span class="badge-pill" style="margin-bottom:0; font-size:0.65rem; padding:2px 6px;">${t.priority}</span>
      </div>
      <h5>${t.name}</h5>
      <p>${t.desc}</p>
      <div class="kanban-card-footer">
        <span class="task-event-lbl"><i class="fa-solid fa-cube"></i> Operations</span>
        <span class="task-xp-val">XP: <span>+${t.xp}</span></span>
      </div>
    `;
    
    if (cols[t.status]) {
      cols[t.status].appendChild(card);
      counts[t.status]++;
    }
  });
  
  Object.keys(counts).forEach(k => {
    document.getElementById(`count-${k}`).textContent = counts[k];
  });
}

function handleDragStart(event, taskId) {
  event.dataTransfer.setData("text/plain", taskId);
  event.effectAllowed = "move";
}

function allowDrop(event) {
  event.preventDefault();
  const wrapper = event.currentTarget.querySelector(".kanban-cards-wrapper");
  if (wrapper) wrapper.classList.add("dragover");
}

document.querySelectorAll(".kanban-col").forEach(col => {
  col.addEventListener("dragleave", () => {
    const wrapper = col.querySelector(".kanban-cards-wrapper");
    if (wrapper) wrapper.classList.remove("dragover");
  });
});

async function handleDrop(event, status) {
  event.preventDefault();
  const wrapper = event.currentTarget.querySelector(".kanban-cards-wrapper");
  if (wrapper) wrapper.classList.remove("dragover");
  
  const taskId = event.dataTransfer.getData("text/plain");
  
  await db.query(() => {
    const task = appState.tasks.find(t => t.id === taskId);
    if (task && task.status !== status) {
      const oldStatus = task.status;
      task.status = status;
      
      if (status === "completed") {
        const vol = getMyVolunteerProfile();
        vol.xp += task.xp;
        document.getElementById("vol-xp-val").textContent = vol.xp;
        
        addLogEntry("TASK", `${vol.name} resolved logistics card: "${task.name}"`, "success");
        return { completed: true, xp: task.xp };
      }
    }
    return null;
  }).then((res) => {
    if (res && res.completed) {
      showToast(`Task resolved! +${res.xp} XP rewarded!`, "success");
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
    } else {
      showToast("Kanban card status updated.", "info");
    }
    renderKanbanBoard();
    if (currentSubTab === "vol-profile") renderVolProfile();
  });
}

function renderVolBrowseEvents() {
  const grid = document.getElementById("vol-browse-events-grid");
  grid.innerHTML = "";
  const vol = getMyVolunteerProfile();
  
  appState.events.forEach(e => {
    const app = vol.applications.find(a => a.eventId === e.id);
    const card = document.createElement("div");
    card.className = "vol-browse-card";
    
    let action = "";
    if (app) {
      let pillClass = "warning";
      if (app.status === "Approved") pillClass = "success";
      else if (app.status === "Rejected") pillClass = "danger";
      action = `<span class="status-pill ${pillClass} btn-block" style="justify-content:center"><span class="status-dot"></span>App Status: ${app.status}</span>`;
    } else {
      action = `<button class="btn btn-primary btn-block" onclick="applyForVolunteerRole('${e.id}')">Apply to Staff</button>`;
    }
    
    card.innerHTML = `
      <h4>${e.title}</h4>
      <span class="vol-browse-date"><i class="fa-regular fa-calendar"></i> ${e.date} &bull; ${e.type}</span>
      <p class="vol-browse-details">${e.description}</p>
      <div class="vol-browse-metrics">
        <span>Roster Limit: <strong>${e.volunteersLimit}</strong></span>
        <span>Hired Crew: <strong>${e.hiredCount}</strong></span>
      </div>
      <div class="form-group" style="margin-bottom:12px;">
        <label>Roster Role Choice</label>
        <select id="role-select-${e.id}">
          ${e.rolesNeeded.map(r => `<option value="${r}">${r}</option>`).join("")}
        </select>
      </div>
      ${action}
    `;
    grid.appendChild(card);
  });
}

async function applyForVolunteerRole(eventId) {
  const choice = document.getElementById(`role-select-${eventId}`).value;
  
  await db.query(() => {
    const vol = getMyVolunteerProfile();
    vol.applications.push({ eventId, role: choice, status: "Pending" });
    addLogEntry("STAFF", `${vol.name} applied for "${choice}" on event ID ${eventId}`, "info");
  });
  
  showToast("Application submitted successfully!", "success");
  renderVolBrowseEvents();
}

function renderVolLeaderboards() {
  const body = document.getElementById("vol-leaderboard-body");
  body.innerHTML = "";
  
  const sorted = [...appState.volunteers].sort((a, b) => b.xp - a.xp);
  sorted.forEach((v, idx) => {
    const level = Math.floor(v.xp / 150) + 1;
    const tierName = level >= 3 ? "Elite Operations" : (level >= 2 ? "Senior Associate" : "Junior Helper");
    const tasksCount = idx === 0 ? 12 : (idx === 1 ? 8 : (idx === 2 ? 5 : 2));
    
    const row = document.createElement("tr");
    let rankHTML = `${idx + 1}`;
    if (idx === 0) rankHTML = '<span style="color: var(--warning)"><i class="fa-solid fa-crown"></i> 1st</span>';
    else if (idx === 1) rankHTML = '<span style="color: #9ca3af"><i class="fa-solid fa-medal"></i> 2nd</span>';
    else if (idx === 2) rankHTML = '<span style="color: #b45309"><i class="fa-solid fa-medal"></i> 3rd</span>';
    
    row.innerHTML = `
      <td>${rankHTML}</td>
      <td><strong>${v.name}</strong></td>
      <td>${tasksCount} Tasks</td>
      <td><span style="color: var(--accent); font-weight:700">${v.xp} XP</span></td>
      <td><span class="status-pill ${level >= 3 ? 'success' : 'info'}"><span class="status-dot"></span>${tierName}</span></td>
    `;
    body.appendChild(row);
  });
}


// ==========================================
// SPONSOR MARKETPLACE & CHAT
// ==========================================
function renderSponsorMatcherProfile() {
  const spon = getMySponsorProfile();
  
  document.getElementById("spon-company-name").value = spon.company;
  document.getElementById("spon-industry").value = spon.industry;
  document.getElementById("spon-budget-cap").value = spon.budgetCap;
  document.getElementById("spon-represent").value = spon.rep;
  document.getElementById("spon-goals").value = spon.goals;
  
  const list = document.getElementById("spon-matching-results");
  list.innerHTML = "";
  
  appState.events.forEach(e => {
    const pct = calculateMatchScore(e, spon);
    const booked = spon.bookings.some(b => b.eventId === e.id);
    
    const card = document.createElement("div");
    card.className = "match-card";
    
    const pctClass = pct >= 80 ? "high" : "medium";
    let button = "";
    if (booked) {
      button = `<button class="btn btn-success btn-sm" disabled><i class="fa-solid fa-check"></i> Partnered</button>`;
    } else {
      button = `<button class="btn btn-primary btn-sm" onclick="bookSponsorshipTier('${e.id}')">Sign Partnership</button>`;
    }
    
    card.innerHTML = `
      <div class="match-left">
        <h5>${e.title}</h5>
        <div class="match-industry">Target Area: <span>${e.industry}</span> &bull; Budget Requirement: $${e.budget.toLocaleString()}</div>
      </div>
      <div class="match-middle">
        <span class="match-percentage ${pctClass}">${pct}% Match</span>
        <span>Relevance score</span>
      </div>
      <div>${button}</div>
    `;
    list.appendChild(card);
  });
}

async function saveSponsorProfile(event) {
  event.preventDefault();
  
  const comp = document.getElementById("spon-company-name").value;
  const ind = document.getElementById("spon-industry").value;
  const limit = parseFloat(document.getElementById("spon-budget-cap").value);
  const rep = document.getElementById("spon-represent").value;
  const goals = document.getElementById("spon-goals").value;
  
  await db.query(() => {
    const spon = getMySponsorProfile();
    spon.company = comp;
    spon.industry = ind;
    spon.budgetCap = limit;
    spon.rep = rep;
    spon.goals = goals;
    
    document.getElementById("sidebar-role-name").textContent = spon.company;
    document.getElementById("spon-budget-val").textContent = "$" + spon.budgetCap.toLocaleString();
    addLogEntry("FUND", `Updated corporate sponsor profile details for ${spon.company}`, "info");
  });
  
  showToast("Profile credentials updated successfully!", "success");
  renderSponsorMatcherProfile();
}

async function bookSponsorshipTier(eventId) {
  const spon = getMySponsorProfile();
  const event = appState.events.find(e => e.id === eventId);
  const cost = Math.round(event.budget * 0.45);
  
  if (cost > spon.budgetCap) {
    showToast("Selected agreement exceeds remaining budget cap capacity.", "danger");
    return;
  }
  
  await db.query(() => {
    spon.bookings.push({ eventId, tier: "Platinum Partner", cost, date: new Date().toISOString().split("T")[0] });
    spon.budgetCap = Math.max(0, spon.budgetCap - cost);
    
    if (!event.sponsors) event.sponsors = [];
    event.sponsors.push({ company: spon.company, tier: "Platinum Partner", funds: cost });
    event.spent = Math.max(0, event.spent - cost * 0.1);
    
    document.getElementById("spon-budget-val").textContent = "$" + spon.budgetCap.toLocaleString();
    addLogEntry("FUND", `${spon.company} signed sponsorship contract with "${event.title}" committing $${cost}.`, "success");
  });
  
  showToast("Ecosystem agreement signed!", "success");
  confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
  renderSponsorMatcherProfile();
}

function renderSponsorBookingsTable() {
  const body = document.getElementById("spon-bookings-table-body");
  body.innerHTML = "";
  
  const spon = getMySponsorProfile();
  spon.bookings.forEach(b => {
    const ev = appState.events.find(e => e.id === b.eventId);
    const evName = ev ? ev.title : "Unknown Event";
    const evDate = ev ? ev.date : "";
    
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${evName}</strong></td>
      <td>${evDate}</td>
      <td>${b.tier}</td>
      <td><strong style="color: var(--highlight)">$${b.cost.toLocaleString()}</strong></td>
      <td><span class="status-pill success"><span class="status-dot"></span>Contract Signed</span></td>
      <td><button class="btn btn-secondary-outline btn-sm" onclick="switchSubTab('spon-messages')"><i class="fa-regular fa-comment"></i> Discussion</button></td>
    `;
    body.appendChild(row);
  });
  
  if (spon.bookings.length === 0) {
    body.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 24px; color: var(--text-muted);">No corporate agreements signed yet. Check Sponsor Matcher!</td></tr>';
  }
}

function renderSponsorRoiCharts() {
  const spon = getMySponsorProfile();
  
  const committed = spon.bookings.reduce((acc, curr) => acc + curr.cost, 0);
  const reach = Math.round(committed * 2.2);
  const leads = Math.round(committed * 0.015);
  const conversions = Math.round(leads * 0.2);
  const roiVal = committed > 0 ? Math.round(((reach + leads * 60) / committed) * 100) : 0;
  
  document.getElementById("spon-roi-reach").textContent = reach.toLocaleString() + "+";
  document.getElementById("spon-roi-leads").textContent = leads;
  document.getElementById("spon-roi-converts").textContent = conversions;
  document.getElementById("spon-roi-percent").textContent = roiVal + "%";
  
  setTimeout(() => {
    renderSponsorCharts(reach, leads, conversions);
  }, 100);
}

function renderSponsorChatPortal() {
  const container = document.getElementById("chat-contacts-list");
  container.innerHTML = "";
  const spon = getMySponsorProfile();
  
  // Show contacts only for partnered events
  const contacts = appState.events.filter(e => spon.bookings.some(b => b.eventId === e.id));
  
  contacts.forEach((e, idx) => {
    const list = appState.chatMessages.filter(m => m.contactId === e.id);
    const snippet = list.length > 0 ? list[list.length - 1].text : "No messages yet.";
    
    const div = document.createElement("div");
    div.className = `chat-contact-item ${activeChatContact === e.id ? 'active' : ''}`;
    div.addEventListener("click", () => selectChatContact(e.id));
    div.innerHTML = `
      <h5>${e.title} Planners</h5>
      <p>${snippet}</p>
    `;
    container.appendChild(div);
    
    if (!activeChatContact && idx === 0) selectChatContact(e.id);
  });
  
  if (contacts.length === 0) {
    container.innerHTML = '<div style="padding:16px; font-size:0.75rem; color:var(--text-muted); text-align:center;">Book a tier to unlock chat lines.</div>';
    document.getElementById("chat-messages-box").innerHTML = `
      <div class="chat-placeholder">
        <i class="fa-regular fa-comments"></i>
        <p>Confirm event sponsorships to chat with coordinators.</p>
      </div>
    `;
    document.getElementById("chat-msg-input").disabled = true;
    document.getElementById("chat-send-btn").disabled = true;
  }
}

function selectChatContact(eventId) {
  activeChatContact = eventId;
  document.querySelectorAll(".chat-contact-item").forEach(item => item.classList.remove("active"));
  
  const ev = appState.events.find(e => e.id === eventId);
  document.getElementById("chat-active-contact-name").textContent = ev ? `Coordinating with ${ev.title} Operations Desk` : "Chat Portal";
  
  document.getElementById("chat-msg-input").disabled = false;
  document.getElementById("chat-send-btn").disabled = false;
  renderChatMessagesLogs();
}

function renderChatMessagesLogs() {
  const box = document.getElementById("chat-messages-box");
  box.innerHTML = "";
  
  const list = appState.chatMessages.filter(m => m.contactId === activeChatContact);
  list.forEach(m => {
    const div = document.createElement("div");
    const outgoing = m.sender === "sponsor";
    div.className = `chat-bubble ${outgoing ? 'outgoing' : 'incoming'}`;
    div.textContent = m.text;
    box.appendChild(div);
  });
  
  box.scrollTop = box.scrollHeight;
}

async function handleSendChatMessage(event) {
  event.preventDefault();
  const input = document.getElementById("chat-msg-input");
  const text = input.value.trim();
  
  if (!text || !activeChatContact) return;
  
  input.value = "";
  
  // Add outgoing message
  appState.chatMessages.push({ contactId: activeChatContact, sender: "sponsor", text, timestamp: new Date().toISOString() });
  saveAppState();
  renderChatMessagesLogs();
  
  // Show typing indicator in conversation logs
  const box = document.getElementById("chat-messages-box");
  const typing = document.createElement("div");
  typing.className = "chat-bubble incoming";
  typing.style.fontStyle = "italic";
  typing.style.opacity = "0.7";
  typing.textContent = "Planners are typing...";
  typing.id = "chat-typing-indicator";
  box.appendChild(typing);
  box.scrollTop = box.scrollHeight;
  
  // Simulated organic coordinator agent reply
  setTimeout(() => {
    const indicator = document.getElementById("chat-typing-indicator");
    if (indicator) indicator.remove();
    
    // Choose dynamic response based on keywords
    let reply = "Noted. We'll pass this query to our floor coordinators and update your team shortly.";
    const lower = text.toLowerCase();
    if (lower.includes("electricity") || lower.includes("power") || lower.includes("plug")) {
      reply = "Yes, all Platinum tables include a 15A dual socket board and extension strips. Standard monitors are also provided.";
    } else if (lower.includes("logo") || lower.includes("banner") || lower.includes("brand")) {
      reply = "Please upload high-res vector branding assets (.svg/.eps) using our Sponsor Matcher options so we can stamp banner signages.";
    } else if (lower.includes("pass") || lower.includes("ticket") || lower.includes("entry")) {
      reply = "Your package includes 4 corporate pass entries. QR entry passes are dispatched directly to your registered rep emails.";
    }
    
    appState.chatMessages.push({ contactId: activeChatContact, sender: "organizer", text: reply, timestamp: new Date().toISOString() });
    saveAppState();
    renderChatMessagesLogs();
    
    // Refresh sidebar contacts snippet
    renderSponsorChatPortal();
  }, 1400);
}


// ==========================================
// PARTICIPANT BOOKINGS & CREDENTIALS
// ==========================================
function renderPartEventsCatalog() {
  const grid = document.getElementById("part-events-grid");
  grid.innerHTML = "";
  
  appState.events.forEach(e => {
    const isReg = appState.myTickets.some(t => t.eventId === e.id);
    const card = document.createElement("div");
    card.className = `part-event-card ${e.type}`;
    
    let button = "";
    if (isReg) {
      button = `<button class="btn btn-success btn-block" disabled><i class="fa-solid fa-circle-check"></i> Ticket Confirmed</button>`;
    } else {
      button = `<button class="btn btn-primary btn-block" onclick="registerParticipantForEvent('${e.id}')">Claim Entrance Pass</button>`;
    }
    
    card.innerHTML = `
      <div class="part-event-banner"><i class="${e.type === 'Hackathon' ? 'fa-solid fa-laptop-code' : 'fa-solid fa-chalkboard-user'}"></i></div>
      <div class="part-event-info">
        <h4>${e.title}</h4>
        <div class="part-event-tag-row">
          <span class="part-event-tag">${e.type}</span>
          <span class="part-event-tag">${e.industry}</span>
        </div>
        <p class="part-event-desc">${e.description}</p>
        <div class="part-event-meta">
          <span><i class="fa-regular fa-calendar-days"></i> ${e.date}</span>
          <span><i class="fa-solid fa-ticket-simple"></i> Free Access</span>
        </div>
        ${button}
      </div>
    `;
    grid.appendChild(card);
  });
}

async function registerParticipantForEvent(eventId) {
  const ev = appState.events.find(e => e.id === eventId);
  const ticketId = "TKT-" + Math.floor(10000 + Math.random() * 90000);
  
  await db.query(() => {
    // Add to My Tickets
    appState.myTickets.push({ eventId, title: ev.title, date: ev.date, ticketId, type: "General Entry Pass" });
    
    // Add to global registers database
    appState.participants.push({
      id: "part-" + (appState.participants.length + 1),
      name: appState.session.name,
      email: appState.session.email,
      eventId, ticketId, type: "General Entry Pass", checkedIn: false
    });
    
    addLogEntry("REG", `${appState.session.name} registered for "${ev.title}" (Ticket: ${ticketId})`, "success");
  });
  
  showToast("Event Entry booked successfully!", "success");
  confetti({ particleCount: 60, spread: 50, origin: { y: 0.8 } });
  renderPartEventsCatalog();
}

function renderPartTicketsGrid() {
  const container = document.getElementById("part-tickets-container");
  container.innerHTML = "";
  
  if (appState.myTickets.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding: 40px; color:var(--text-muted); width: 100%;">You have not claimed event passes yet.</div>';
    return;
  }
  
  appState.myTickets.forEach(t => {
    const match = appState.participants.find(p => p.ticketId === t.ticketId);
    const checked = match ? match.checkedIn : false;
    
    const card = document.createElement("div");
    card.className = "ticket-pass";
    card.innerHTML = `
      <div class="ticket-pass-header">
        <div class="ticket-pass-logo"><span>EVENTOSPHERE</span><span>ENTRY PASS</span></div>
        <div class="ticket-pass-title">
          <h4>${t.title}</h4>
          <div class="ticket-pass-date"><i class="fa-regular fa-clock"></i> Starts: ${t.date} at 09:00 AM</div>
        </div>
      </div>
      <div class="ticket-pass-body">
        <div class="ticket-qr-container">
          <canvas id="qr-${t.ticketId}" class="ticket-qr-canvas" width="120" height="120"></canvas>
        </div>
        <div class="ticket-info-row">
          <div>Attendee Name <span class="ticket-info-val">${appState.session.name}</span></div>
          <div>Ticket Code <span class="ticket-info-val" style="color:var(--highlight)">${t.ticketId}</span></div>
        </div>
        <div class="ticket-info-row" style="margin-top:12px; border-top:1px solid rgba(255,255,255,0.03); padding-top:10px;">
          <div>Pass Access <span class="ticket-info-val">${t.type}</span></div>
          <div>Check-in Status <span class="ticket-info-val" style="color: ${checked ? 'var(--success)' : 'var(--warning)'}">${checked ? 'Verified' : 'Pending Desk'}</span></div>
        </div>
      </div>
    `;
    container.appendChild(card);
    
    // Draw QR Pass
    setTimeout(() => {
      new QRious({
        element: document.getElementById(`qr-${t.ticketId}`),
        value: t.ticketId,
        size: 120,
        background: '#ffffff',
        foreground: '#0c0d16',
        level: 'H'
      });
    }, 40);
  });
}

function renderPartNetworkingHub() {
  const grid = document.getElementById("part-networking-grid");
  grid.innerHTML = "";
  
  peersData.forEach(p => {
    const isConnected = appState.myConnects.some(c => c.id === p.id);
    const card = document.createElement("div");
    card.className = "peer-card";
    
    let btn = "";
    if (isConnected) {
      btn = `<button class="btn btn-secondary-outline btn-sm btn-block" disabled><i class="fa-solid fa-user-check"></i> Connected</button>`;
    } else {
      btn = `<button class="btn btn-primary btn-sm btn-block" onclick="connectWithPeer('${p.id}')">Connect</button>`;
    }
    
    card.innerHTML = `
      <div class="peer-avatar"><i class="fa-solid fa-user-tag"></i></div>
      <h5>${p.name}</h5>
      <span class="badge-pill" style="margin:6px 0; font-size:0.6rem; padding:2px 6px;">${p.interests}</span>
      <p class="peer-skills-lbl">Focus Area: ${p.skills}</p>
      ${btn}
    `;
    grid.appendChild(card);
  });
  
  const list = document.getElementById("part-connects-list");
  list.innerHTML = "";
  
  appState.myConnects.forEach(c => {
    const li = document.createElement("li");
    li.className = "connect-item";
    li.innerHTML = `
      <div class="connect-item-left">
        <div class="connect-item-avatar">${c.name.substring(0, 2)}</div>
        <div>
          <strong>${c.name}</strong>
          <div style="font-size:0.7rem; color:var(--text-muted);">${c.skills}</div>
        </div>
      </div>
      <span class="status-pill success"><span class="status-dot"></span>Connected</span>
    `;
    list.appendChild(li);
  });
  
  if (appState.myConnects.length === 0) {
    list.innerHTML = '<li style="text-align:center; font-size:0.8rem; color:var(--text-muted); padding: 12px;">No connected attendees.</li>';
  }
}

async function connectWithPeer(peerId) {
  await db.query(() => {
    const peer = peersData.find(p => p.id === peerId);
    if (peer) {
      appState.myConnects.push({ id: peer.id, name: peer.name, skills: peer.skills, connected: true });
      addLogEntry("PEER", `Connected with peer hacker: ${peer.name}`, "info");
    }
  });
  
  showToast("Peer connection request verified!", "success");
  renderPartNetworkingHub();
}

function renderPartCertificatesLedger() {
  const grid = document.getElementById("part-certs-grid");
  grid.innerHTML = "";
  
  const myCerts = appState.certificates.filter(c => c.recipientEmail === appState.session.email);
  myCerts.forEach(c => {
    const card = document.createElement("div");
    card.className = "cert-ledger-card";
    card.innerHTML = `
      <div class="cert-ledger-icon"><i class="fa-solid fa-medal"></i></div>
      <h4>${c.eventName} Credentials</h4>
      <p class="cert-ledger-event">Issued: ${c.issueDate} &bull; ID: ${c.certId}</p>
      <button class="btn btn-primary btn-sm btn-block" onclick="viewCertificateModal('${c.id}')"><i class="fa-solid fa-expand"></i> View Certificate</button>
    `;
    grid.appendChild(card);
  });
  
  if (myCerts.length === 0) {
    grid.innerHTML = `
      <div class="panel-action-box" style="width: 100%;">
        <i class="fa-solid fa-stamp" style="font-size: 2rem; color: var(--text-muted); margin-bottom: 8px;"></i>
        <p>No verified digital credentials issued to you yet.</p>
        <p style="font-size:0.75rem;">Checked-in status is required. Scan your ticket in the Organizer check-in simulator to stamp credentials.</p>
      </div>
    `;
  }
}

let activeViewingCert = null;
function viewCertificateModal(certId) {
  const cert = appState.certificates.find(c => c.id === certId);
  if (cert) {
    activeViewingCert = cert;
    document.getElementById("cert-modal").classList.remove("hidden");
    const canvas = document.getElementById("modal-cert-canvas");
    
    drawCertificateOnCanvas(
      canvas, cert.recipientName, cert.eventName, cert.issueDate,
      cert.signatory, cert.org, cert.heading || "Certificate of Excellence",
      cert.subtext || "For outstanding performance during event operations.", cert.certId
    );
  }
}

function closeCertModal() {
  document.getElementById("cert-modal").classList.add("hidden");
  activeViewingCert = null;
}

function downloadModalCert() {
  if (activeViewingCert) {
    const canvas = document.getElementById("modal-cert-canvas");
    const link = document.createElement("a");
    link.download = `Certificate_${activeViewingCert.recipientName.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Crisp HD Certificate downloaded!", "success");
  }
}

function renderPartUpdatesAndFeedback() {
  const feed = document.getElementById("part-alerts-feed");
  feed.innerHTML = "";
  
  const alerts = appState.broadcasts.filter(b => b.target === 'all' || b.target === 'participants');
  alerts.forEach(a => {
    const card = document.createElement("div");
    card.className = "alert-feed-card";
    card.innerHTML = `
      <div class="alert-feed-header">
        <h5>${a.title}</h5>
        <span>${a.date}</span>
      </div>
      <div class="alert-feed-body">${a.body}</div>
    `;
    feed.appendChild(card);
  });
  
  const select = document.getElementById("feedback-event");
  select.innerHTML = "";
  
  appState.myTickets.forEach((t, idx) => {
    const opt = document.createElement("option");
    opt.value = t.eventId;
    opt.textContent = t.title;
    if (idx === 0) opt.selected = true;
    select.appendChild(opt);
  });
  
  if (appState.myTickets.length === 0) {
    select.innerHTML = '<option value="">No claimed events found.</option>';
  }
}

async function handleFeedbackSubmit(event) {
  event.preventDefault();
  const eventId = document.getElementById("feedback-event").value;
  
  if (!eventId) {
    showToast("Registered event needed to submit review.", "danger");
    return;
  }
  
  const ratingStars = document.getElementsByName("stars");
  let rating = 5;
  for (let i = 0; i < ratingStars.length; i++) {
    if (ratingStars[i].checked) {
      rating = parseInt(ratingStars[i].value);
      break;
    }
  }
  
  const comment = document.getElementById("feedback-text").value;
  const evObj = appState.events.find(e => e.id === eventId);
  const eventTitle = evObj ? evObj.title : "Unknown Event";
  
  await db.query(() => {
    appState.feedbacks.push({ id: "fb-" + (appState.feedbacks.length+1), eventId, eventTitle, rating, comment, date: new Date().toISOString().split("T")[0] });
    addLogEntry("FEEDBACK", `Submitted feedback rating ${rating}/5 for ${eventTitle}`, "info");
  });
  
  document.getElementById("feedback-form").reset();
  showToast("Feedback submitted. Thank you!", "success");
}


// ==========================================
// BACKGROUND SIMULATION SYSTEM
// ==========================================
function runSimulationTick() {
  if (appState.events.length === 0) return;
  
  // Pick random registrant details
  const randomName = namePool[Math.floor(Math.random() * namePool.length)];
  const randomEmail = randomName.toLowerCase().replace(/\s+/g, '') + "@college.edu";
  const randomEvent = appState.events[Math.floor(Math.random() * appState.events.length)];
  const ticketId = "TKT-" + Math.floor(10000 + Math.random() * 90000);
  const ticketTiers = ["General Pass", "General Pass", "VIP Pass"];
  const selectedTier = ticketTiers[Math.floor(Math.random() * ticketTiers.length)];
  
  // Update State DB
  appState.participants.push({
    id: "part-" + (appState.participants.length + 1),
    name: randomName,
    email: randomEmail,
    eventId: randomEvent.id,
    ticketId,
    type: selectedTier,
    checkedIn: false
  });
  
  // Track connections count increment
  simulatedUsersCount += Math.floor(Math.random() * 4) + 1;
  const counter = document.getElementById("sim-active-count");
  if (counter) counter.textContent = simulatedUsersCount.toLocaleString();
  
  // Logging updates
  addLogEntry("SYNC", `Background registration: ${randomName} signed up for "${randomEvent.title}"`, "info");
  saveAppState();
  
  // Display toast alerts
  showToast(`Live Registration: ${randomName} joined ${randomEvent.title}!`, "success");
  
  // Perform soft views refresh
  if (document.getElementById("dashboard-shell").classList.contains("hidden") === false) {
    loadSubTabDetails(currentSubTab);
  }
}

// Manual user trigger simulation
function triggerSimulateRegistration() {
  runSimulationTick();
}

// Modal Stream log triggers
function showLiveActivityModal() {
  const modal = document.getElementById("activity-modal");
  modal.classList.remove("hidden");
  
  // Populate log rows
  const box = document.getElementById("activity-log-stream");
  box.innerHTML = "";
  
  appState.activityLogs.forEach(log => {
    const p = document.createElement("p");
    p.className = `log-line log-${log.level}`;
    p.innerHTML = `<span class="log-time">[${log.time}]</span> <span class="log-tag">[${log.tag}]</span> ${log.msg}`;
    box.appendChild(p);
  });
}

function closeActivityModal() {
  document.getElementById("activity-modal").classList.add("hidden");
}
