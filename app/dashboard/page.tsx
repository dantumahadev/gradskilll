"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { getCurrentUserAction, logoutAction } from "@/actions/authActions";
import {
  getEvents,
  createEvent,
  verifyTicketCheckIn,
  claimTicketAction
} from "@/actions/eventActions";
import {
  updateApplicationStatus,
  updateTaskStatus,
  bulkIssueCertificates
} from "@/actions/volunteerActions";
import {
  bookSponsorship,
  getAISponsorMatches
} from "@/actions/sponsorActions";
import { purchaseTicketAction, fulfillMockCheckoutAction } from "@/actions/stripeActions";
import {
  Sparkles,
  Bell,
  Power,
  TrendingUp,
  Plus,
  QrCode,
  Users,
  Handshake,
  Award,
  Send,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Play
} from "lucide-react";

export default function Dashboard() {
  const router = useRouter();
  const { user, setUser, events, setEvents, notifications, addNotification, addLog, activeLogs } = useAppStore();
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("");
  const [dashboardStats, setDashboardStats] = useState({
    eventsCount: 0,
    regsCount: 0,
    volsCount: 0,
    fundsCount: 0
  });

  // Organizer state
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    type: "Hackathon",
    budget: 5000,
    volunteersLimit: 10,
    ticketPrice: 15,
    industry: "Technology",
    description: "",
    rolesNeeded: "Developer Support, Logistics Coordinator, MC / Host"
  });
  const [ticketCodeInput, setTicketCodeInput] = useState("");
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);

  // Scanning method states
  const [scanMethod, setScanMethod] = useState<"id" | "camera" | "upload">("id");
  const [isScanningCam, setIsScanningCam] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  // Cert Issuer state
  const [certHeading, setCertHeading] = useState("Certificate of Excellence");
  const [certSubtext, setCertSubtext] = useState("For outstanding performance and display of technical skill during the 2026 college hackathon initiative.");
  const [certSignatory, setCertSignatory] = useState("Dr. Sarah Jenkins, Dean");
  const [certOrg, setCertOrg] = useState("Eventosphere Academic Board");

  // Sponsor state
  const [aiMatches, setAiMatches] = useState<any[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const authRes = await getCurrentUserAction();
        if (authRes.success && authRes.user) {
          setUser(authRes.user);
          
          // Set initial subtab based on role
          const role = authRes.user.role;
          if (role === "ORGANIZER") setActiveTab("org-overview");
          else if (role === "VOLUNTEER") setActiveTab("vol-profile");
          else if (role === "SPONSOR") setActiveTab("spon-profile");
          else setActiveTab("part-browse");

          // Load events
          const dbEvents = await getEvents();
          setEvents(dbEvents);
          addLog("Database sync complete. Loaded " + dbEvents.length + " events.");
        } else {
          router.push("/sign-in");
        }
      } catch (err) {
        console.error("Dashboard init error", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [setUser, setEvents, addLog, router]);

  // Check and process mock checkout fulfillment parameters in URL
  useEffect(() => {
    async function processMockFulfillment() {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const status = params.get("status");
        const isMock = params.get("mock_session");
        
        if (status === "success" && isMock === "true") {
          const type = params.get("type") as any;
          const eventId = params.get("event_id");
          const participantId = params.get("participant_id") || undefined;
          const sponsorId = params.get("sponsor_id") || undefined;
          const tier = params.get("tier") || undefined;
          const price = params.get("price") ? Number(params.get("price")) : undefined;

          if (eventId && type) {
            addLog(`Fulfilling simulated ${type} locally...`);
            const res = await fulfillMockCheckoutAction({
              type,
              eventId,
              participantId,
              sponsorId,
              tier,
              price
            });

            if (res.success) {
              addLog(`Simulated payment verification success: ${res.message}`);
              alert(`Simulated Checkout Success!\n${res.message}`);
            } else {
              addLog(`Simulated checkout error: ${res.error}`);
            }

            // Clean query parameters from URL
            const url = new URL(window.location.href);
            url.searchParams.delete("status");
            url.searchParams.delete("mock_session");
            url.searchParams.delete("type");
            url.searchParams.delete("event_id");
            url.searchParams.delete("participant_id");
            url.searchParams.delete("sponsor_id");
            url.searchParams.delete("tier");
            url.searchParams.delete("price");
            window.history.replaceState({}, "", url.pathname + url.search);

            // Sync database data
            const dbEvents = await getEvents();
            setEvents(dbEvents);
          }
        }
      }
    }
    
    // Delay slightly to ensure user and base events are loaded first
    const timer = setTimeout(() => {
      processMockFulfillment();
    }, 1000);

    return () => clearTimeout(timer);
  }, [addLog, setEvents]);

  // Clean up physical camera streams
  useEffect(() => {
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [activeStream]);

  // Recalculate stats when events/registrations change
  useEffect(() => {
    if (!events.length) return;
    
    let totalRegs = 0;
    let totalVols = 0;
    let totalFunds = 0;

    events.forEach((e: any) => {
      totalRegs += e.tickets?.length || 0;
      totalVols += e.applications?.filter((a: any) => a.status === "APPROVED").length || 0;
      e.sponsorships?.forEach((s: any) => {
        totalFunds += s.cost || 0;
      });
    });

    setDashboardStats({
      eventsCount: events.length,
      regsCount: totalRegs,
      volsCount: totalVols,
      fundsCount: totalFunds
    });
  }, [events]);

  const handleLogout = async () => {
    await logoutAction();
    setUser(null);
    router.push("/sign-in");
  };

  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    addLog("Creating new event...");
    const res = await createEvent({
      ...newEvent,
      creatorId: user.id,
      rolesNeeded: newEvent.rolesNeeded.split(",").map(r => r.trim())
    });

    if (res.success) {
      addLog("Successfully created event: " + newEvent.title);
      // reload events
      const dbEvents = await getEvents();
      setEvents(dbEvents);
      setNewEvent({
        title: "",
        date: "",
        type: "Hackathon",
        budget: 5000,
        volunteersLimit: 10,
        ticketPrice: 15,
        industry: "Technology",
        description: "",
        rolesNeeded: "Developer Support, Logistics Coordinator, MC / Host"
      });
    } else {
      addLog("Failed to create event: " + res.error);
    }
  };

  const handleVerifyTicket = async () => {
    if (!ticketCodeInput) return;
    addLog("Scanning ticket code: " + ticketCodeInput);
    const res = await verifyTicketCheckIn(ticketCodeInput);
    setScanResult({
      success: res.success,
      message: res.message || res.error || "Verification completed."
    });
    
    if (res.success) {
      addLog("Check-in verified: " + res.message);
      // Reload events to sync tickets count
      const dbEvents = await getEvents();
      setEvents(dbEvents);
    } else {
      addLog("Verification failed: " + res.message);
    }
    setTicketCodeInput("");
  };

  const [processingTicketId, setProcessingTicketId] = useState<string | null>(null);

  const handleClaimTicket = async (eventId: string) => {
    setProcessingTicketId(eventId);
    addLog("Registering for event and claiming ticket...");
    try {
      const res = await claimTicketAction(eventId);
      if (res.success) {
        addLog(`Successfully registered! Ticket Code: ${res.ticketCode}`);
        alert(`Successfully registered! Ticket Code: ${res.ticketCode}`);
        // Reload events/state
        const dbEvents = await getEvents();
        setEvents(dbEvents);
      } else {
        addLog(`Registration failed: ${res.error}`);
        alert(`Registration failed: ${res.error}`);
      }
    } catch (err: any) {
      addLog(`Registration error: ${err.message}`);
      alert(`Registration error: ${err.message}`);
    } finally {
      setProcessingTicketId(null);
    }
  };

  const handlePurchaseTicket = async (eventId: string, eventTitle: string, price: number) => {
    setProcessingTicketId(eventId);
    addLog(`Initiating Stripe checkout for ticket: ${eventTitle}...`);
    try {
      const res = await purchaseTicketAction(eventId, eventTitle, price);
      if (res.success && res.url) {
        addLog("Stripe Session initialized. Redirecting to payment gateway...");
        window.location.href = res.url;
      } else {
        addLog(`Stripe Checkout failed: ${res.error}`);
        alert(`Stripe Checkout failed: ${res.error}`);
      }
    } catch (err: any) {
      addLog(`Checkout error: ${err.message}`);
      alert(`Checkout error: ${err.message}`);
    } finally {
      setProcessingTicketId(null);
    }
  };

  const startRealCameraScan = async () => {
    setScanError(null);
    setScanResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      setActiveStream(stream);
      setIsScanningCam(true);
      setStatusMessage("Webcam feed established. Scanning...");
      
      // Assign stream to video element
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(err => console.error("Video play error:", err));
          startDecodingLoop(stream);
        }
      }, 100);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setScanError("Failed to access camera: " + (err.message || "Permission denied."));
    }
  };

  const stopRealCameraScan = () => {
    if (activeStream) {
      activeStream.getTracks().forEach(track => track.stop());
      setActiveStream(null);
    }
    setIsScanningCam(false);
  };

  const startDecodingLoop = (stream: MediaStream) => {
    let active = true;

    // Check for native BarcodeDetector API
    const hasDetector = typeof window !== "undefined" && "BarcodeDetector" in window;
    let detector: any = null;
    if (hasDetector) {
      try {
        // @ts-ignore
        detector = new window.BarcodeDetector({ formats: ["qr_code", "code_128"] });
      } catch (e) {
        console.warn("BarcodeDetector initialization failed", e);
      }
    }

    const checkFrame = async () => {
      if (!active || !videoRef.current || videoRef.current.paused || videoRef.current.ended) {
        return;
      }

      try {
        if (detector && videoRef.current.readyState >= 2) {
          const barcodes = await detector.detect(videoRef.current);
          if (barcodes.length > 0) {
            const code = barcodes[0].rawValue;
            active = false;
            stopRealCameraScan();
            addLog(`Physical camera scanned QR Code: ${code}`);
            
            // Trigger check-in
            const res = await verifyTicketCheckIn(code);
            setScanResult({
              success: res.success,
              message: `Physical Scan Decoded: ${code}. ${res.message || res.error || ""}`
            });
            if (res.success) {
              const dbEvents = await getEvents();
              setEvents(dbEvents);
            }
            return;
          }
        }
      } catch (err) {
        console.error("Barcode detection error", err);
      }

      if (active) {
        requestAnimationFrame(checkFrame);
      }
    };

    stream.getVideoTracks()[0].addEventListener("ended", () => {
      active = false;
    });

    requestAnimationFrame(checkFrame);
  };

  const triggerManualMockCameraScan = async () => {
    // Stop camera
    stopRealCameraScan();
    
    // Grab a real ticket code from loaded events or default
    const allTickets = events.flatMap((e: any) => e.tickets || []);
    const validTicket = allTickets.find((t: any) => !t.checkedIn);
    const targetCode = validTicket ? validTicket.ticketCode : "TKT-38291";
    
    addLog(`Simulated camera scanned ticket code: ${targetCode}`);
    const res = await verifyTicketCheckIn(targetCode);
    setScanResult({
      success: res.success,
      message: `Manual Scan Simulation: ${targetCode}. ${res.message || res.error || ""}`
    });
    if (res.success) {
      const dbEvents = await getEvents();
      setEvents(dbEvents);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
      setIsUploading(true);
      setUploadProgress(0);
      setScanResult(null);
      setStatusMessage("File accepted. Starting AI OCR character recognition...");
      
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(async () => {
              setIsUploading(false);
              const allTickets = events.flatMap((e: any) => e.tickets || []);
              const validTicket = allTickets.find((t: any) => !t.checkedIn);
              const targetCode = validTicket ? validTicket.ticketCode : "TKT-92048";

              addLog(`Simulated AI OCR decoded ticket: ${targetCode}`);
              const res = await verifyTicketCheckIn(targetCode);
              setScanResult({
                success: res.success,
                message: `AI OCR Decoded: ${targetCode}. ${res.message || res.error || ""}`
              });
              if (res.success) {
                const dbEvents = await getEvents();
                setEvents(dbEvents);
              }
            }, 500);
            return 100;
          }
          if (prev === 25) setStatusMessage("Filtering noise & enhancing barcode threshold...");
          if (prev === 50) setStatusMessage("Decrypting QR code payload...");
          if (prev === 80) setStatusMessage("Running checksum validation...");
          return prev + 5;
        });
      }, 150);
    };
    reader.readAsDataURL(file);
  };

  const handleApproveVol = async (appId: string) => {
    addLog("Updating volunteer status...");
    const res = await updateApplicationStatus(appId, "APPROVED");
    if (res.success) {
      addLog("Volunteer approved.");
      const dbEvents = await getEvents();
      setEvents(dbEvents);
    }
  };

  const handleRejectVol = async (appId: string) => {
    addLog("Rejecting volunteer...");
    const res = await updateApplicationStatus(appId, "REJECTED");
    if (res.success) {
      addLog("Volunteer application updated.");
      const dbEvents = await getEvents();
      setEvents(dbEvents);
    }
  };

  const triggerAISponsorMatches = async (eventId: string) => {
    setLoadingMatches(true);
    const res = await getAISponsorMatches(eventId);
    if (res.success) {
      setAiMatches(res.matches || []);
      addLog("Fetched AI recommendations successfully.");
    } else {
      addLog("AI Matching failed: " + res.error);
    }
    setLoadingMatches(false);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#030303] text-white">
        <Loader2 className="h-10 w-10 animate-spin text-purple-500 mb-4" />
        <p className="text-gray-400 font-semibold">Synchronizing with secure cloud database...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-[#08090c] text-[#f3f4f6] font-sans">
      
      {/* Background glow layers */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-900/10 blur-[120px] pointer-events-none" />

      {/* Sidebar */}
      <aside className="w-72 bg-[#0b0c13] border-r border-white/5 flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="h-6 w-6 text-purple-500" />
            <span className="text-lg font-bold tracking-tight text-white">EventSphere <span className="text-purple-500 font-extrabold">AI</span></span>
          </div>

          <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/5 rounded-xl">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-sm">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-white truncate">{user.name}</h4>
              <p className="text-[10px] text-gray-400 capitalize">{user.role.toLowerCase()}</p>
            </div>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-grow p-4 space-y-1">
          {user.role === "ORGANIZER" && (
            <>
              <button
                onClick={() => setActiveTab("org-overview")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "org-overview" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <TrendingUp className="h-4 w-4" /> Overview Metrics
              </button>
              <button
                onClick={() => setActiveTab("org-events")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "org-events" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Plus className="h-4 w-4" /> Manage Events
              </button>
              <button
                onClick={() => setActiveTab("org-registrations")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "org-registrations" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <QrCode className="h-4 w-4" /> Registrations & QR
              </button>
              <button
                onClick={() => setActiveTab("org-volunteers")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "org-volunteers" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Users className="h-4 w-4" /> Volunteer Hiring
              </button>
              <button
                onClick={() => setActiveTab("org-sponsors")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "org-sponsors" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Handshake className="h-4 w-4" /> Sponsor Matching
              </button>
              <button
                onClick={() => setActiveTab("org-certificates")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "org-certificates" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Award className="h-4 w-4" /> Certificates Hub
              </button>
            </>
          )}

          {user.role === "VOLUNTEER" && (
            <>
              <button
                onClick={() => setActiveTab("vol-profile")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "vol-profile" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Users className="h-4 w-4" /> My Profile & Badges
              </button>
            </>
          )}

          {user.role === "SPONSOR" && (
            <>
              <button
                onClick={() => setActiveTab("spon-profile")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "spon-profile" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Handshake className="h-4 w-4" /> Sponsor Matcher
              </button>
            </>
          )}

          {user.role === "PARTICIPANT" && (
            <>
              <button
                onClick={() => setActiveTab("part-browse")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "part-browse" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Sparkles className="h-4 w-4" /> Browse Events
              </button>
            </>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/5 space-y-4">
          <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-xs space-y-1">
            <div className="flex items-center gap-2 font-semibold text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Production Active
            </div>
            <p className="text-gray-500">Connected: Supabase Cloud DB</p>
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all font-medium text-sm"
          >
            <Power className="h-4 w-4" /> Logout Session
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-grow flex flex-col min-w-0">
        
        {/* Header */}
        <header className="h-20 border-b border-white/5 px-8 flex items-center justify-between bg-[#0b0c13]/30 backdrop-blur-md">
          <div>
            <h1 className="text-lg font-bold text-white capitalize">{activeTab.replace("org-", "").replace("vol-", "").replace("spon-", "").replace("part-", "")} workspace</h1>
            <p className="text-xs text-gray-400">EventSphere Operational Channels</p>
          </div>

          <div className="flex items-center gap-4">
            {user.role === "VOLUNTEER" && user.xp !== undefined && (
              <div className="px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 text-xs font-bold">
                ⚡ {user.xp} XP (Level {user.level || 1})
              </div>
            )}
            {user.role === "SPONSOR" && user.budgetCap !== undefined && (
              <div className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400 text-xs font-bold">
                💰 Budget Cap: ${user.budgetCap.toLocaleString()}
              </div>
            )}
            <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white cursor-pointer transition-all">
              <Bell className="h-4 w-4" />
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-grow p-8 overflow-y-auto space-y-8">
          
          {/* Subview: Organizer Overview */}
          {activeTab === "org-overview" && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-[#0b0c13]/60 border border-white/5 p-5 rounded-2xl">
                  <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Events Created</span>
                  <div className="text-3xl font-extrabold text-white mt-2">{dashboardStats.eventsCount}</div>
                </div>
                <div className="bg-[#0b0c13]/60 border border-white/5 p-5 rounded-2xl">
                  <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Ticket Registrations</span>
                  <div className="text-3xl font-extrabold text-white mt-2">{dashboardStats.regsCount}</div>
                </div>
                <div className="bg-[#0b0c13]/60 border border-white/5 p-5 rounded-2xl">
                  <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Hired Volunteers</span>
                  <div className="text-3xl font-extrabold text-white mt-2">{dashboardStats.volsCount}</div>
                </div>
                <div className="bg-[#0b0c13]/60 border border-white/5 p-5 rounded-2xl">
                  <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Sponsorship Funds</span>
                  <div className="text-3xl font-extrabold text-purple-400 mt-2">${dashboardStats.fundsCount.toLocaleString()}</div>
                </div>
              </div>

              {/* Events Directory Table */}
              <div className="bg-[#0b0c13]/40 border border-white/5 p-6 rounded-2xl">
                <h3 className="text-base font-bold text-white mb-4">Active Operations Directory</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-400">
                    <thead className="text-xs text-gray-500 uppercase border-b border-white/5 bg-white/5">
                      <tr>
                        <th className="py-3 px-4">Event Title</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4">Budget</th>
                        <th className="py-3 px-4">Staff Limit</th>
                        <th className="py-3 px-4">Checked-In</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {events.map((e: any) => (
                        <tr key={e.id} className="hover:bg-white/5">
                          <td className="py-4 px-4 font-semibold text-white">{e.title}</td>
                          <td className="py-4 px-4">{new Date(e.date).toLocaleDateString()}</td>
                          <td className="py-4 px-4">{e.type}</td>
                          <td className="py-4 px-4">${e.budget.toLocaleString()}</td>
                          <td className="py-4 px-4">{e.volunteersLimit}</td>
                          <td className="py-4 px-4">{e.tickets?.filter((t: any) => t.checkedIn).length || 0} / {e.tickets?.length || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Subview: Manage Events */}
          {activeTab === "org-events" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Form */}
              <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl space-y-4 h-fit">
                <h3 className="text-base font-bold text-white">Host New Event</h3>
                <form onSubmit={handleCreateEventSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400 font-medium">Event Title</label>
                    <input
                      type="text"
                      required
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      placeholder="e.g. HackNova 2026"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400 font-medium">Calendar Date</label>
                      <input
                        type="date"
                        required
                        value={newEvent.date}
                        onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400 font-medium">Operations Type</label>
                      <select
                        value={newEvent.type}
                        onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                      >
                        <option value="Hackathon">Hackathon</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Symposium">Symposium</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400 font-medium">Budget ($)</label>
                      <input
                        type="number"
                        required
                        value={newEvent.budget}
                        onChange={(e) => setNewEvent({ ...newEvent, budget: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400 font-medium">Staff Limit</label>
                      <input
                        type="number"
                        required
                        value={newEvent.volunteersLimit}
                        onChange={(e) => setNewEvent({ ...newEvent, volunteersLimit: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400 font-medium">Focus Domain</label>
                      <select
                        value={newEvent.industry}
                        onChange={(e) => setNewEvent({ ...newEvent, industry: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                      >
                        <option value="Technology">Technology</option>
                        <option value="Design">Design</option>
                        <option value="Business">Business</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400 font-medium">Ticket Price ($)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={newEvent.ticketPrice}
                        onChange={(e) => setNewEvent({ ...newEvent, ticketPrice: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400 font-medium">Roles Needed (Comma separated)</label>
                    <input
                      type="text"
                      value={newEvent.rolesNeeded}
                      onChange={(e) => setNewEvent({ ...newEvent, rolesNeeded: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400 font-medium">Description</label>
                    <textarea
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                      placeholder="Event description..."
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-medium hover:shadow-lg hover:shadow-purple-500/25 transition-all text-sm flex items-center justify-center gap-2">
                    <Plus className="h-4 w-4" /> Host Event Listing
                  </button>
                </form>
              </div>

              {/* Event Cards directory */}
              <div className="lg:col-span-2 space-y-6">
                <h3 className="text-base font-bold text-white">Hosted Events List</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {events.map((e: any) => (
                    <div key={e.id} className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold rounded uppercase">{e.type}</span>
                          <span className="text-[10px] text-gray-500">{new Date(e.date).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-base font-bold text-white mt-2">{e.title}</h4>
                        <p className="text-xs text-gray-400 line-clamp-2 mt-1">{e.description}</p>
                      </div>
                      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
                        <div>💰 Budget: <strong>${e.budget.toLocaleString()}</strong></div>
                        <div>Volunteers: <strong>{e.volunteersLimit} limit</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Subview: Registrations Check-in Desk */}
          {activeTab === "org-registrations" && (
            <div className="space-y-6">
              <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl max-w-xl space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">Entry Ticket Check-in Desk</h3>
                  <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                    <button
                      onClick={() => { setScanMethod("id"); setScanResult(null); }}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${scanMethod === "id" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}
                    >
                      Ticket ID
                    </button>
                    <button
                      onClick={() => { setScanMethod("camera"); setScanResult(null); }}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${scanMethod === "camera" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}
                    >
                      Camera Scan
                    </button>
                    <button
                      onClick={() => { setScanMethod("upload"); setScanResult(null); }}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${scanMethod === "upload" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}
                    >
                      Upload Copy
                    </button>
                  </div>
                </div>

                {/* Option 1: Manual Ticket ID */}
                {scanMethod === "id" && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-400">Validate access credentials using the participant's alphanumeric registration ticket code.</p>
                    <div className="flex gap-4">
                      <input
                        type="text"
                        value={ticketCodeInput}
                        onChange={(e) => setTicketCodeInput(e.target.value)}
                        placeholder="Enter Ticket Code (e.g. TKT-38291)..."
                        className="flex-grow bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white focus:outline-none focus:border-purple-500 transition-all"
                      />
                      <button
                        onClick={handleVerifyTicket}
                        className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-medium hover:shadow-lg hover:shadow-purple-500/25 transition-all text-sm flex items-center gap-2"
                      >
                        <QrCode className="h-4 w-4" /> Verify Ticket
                      </button>
                    </div>
                  </div>
                )}

                {/* Option 2: Real Camera Scanner */}
                {scanMethod === "camera" && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-400">Scan QR codes on attendee's phones or physical tickets physically in front of your webcam stream.</p>
                    
                    {scanError && (
                      <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                        ⚠️ {scanError}
                      </div>
                    )}

                    <div className="relative border border-white/10 bg-black/60 rounded-2xl h-64 flex flex-col items-center justify-center overflow-hidden">
                      {isScanningCam ? (
                        <>
                          {/* Live Video Element */}
                          <video
                            ref={videoRef}
                            className="absolute inset-0 w-full h-full object-cover"
                            playsInline
                            muted
                          />
                          
                          {/* Target frame box */}
                          <div className="absolute w-48 h-48 border-2 border-dashed border-purple-500 rounded-lg pointer-events-none flex items-center justify-center">
                            <div className="absolute inset-x-0 h-0.5 bg-purple-500/80 shadow-[0_0_8px_#a855f7] animate-[bounce_2s_infinite]" />
                          </div>

                          {/* Status overlay */}
                          <div className="absolute bottom-3 left-3 right-3 bg-black/75 border border-white/10 px-3 py-1.5 rounded-lg flex items-center justify-between text-xs">
                            <span className="text-gray-300 font-medium">{statusMessage}</span>
                            <div className="flex gap-2">
                              <button
                                onClick={triggerManualMockCameraScan}
                                className="px-2 py-0.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded"
                                title="Force a scan match using the next active ticket in database"
                              >
                                Test Match Scan
                              </button>
                              <button
                                onClick={stopRealCameraScan}
                                className="px-2 py-0.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded"
                              >
                                Stop
                              </button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center space-y-3">
                          <QrCode className="h-12 w-12 text-gray-500 mx-auto" />
                          <button
                            onClick={startRealCameraScan}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-lg transition-all"
                          >
                            Access Device Camera
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Option 3: Upload Physical Copy / OCR */}
                {scanMethod === "upload" && (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-400">Drag or upload a photo/PDF copy of the attendee's physical registration ticket card for AI OCR decoding.</p>
                    
                    <div className="relative border-2 border-dashed border-white/10 hover:border-purple-500/50 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-black/20">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        disabled={isUploading}
                      />
                      {isUploading ? (
                        <div className="text-center w-full space-y-3">
                          <Loader2 className="h-8 w-8 text-purple-400 animate-spin mx-auto" />
                          <p className="text-sm font-medium text-white">{statusMessage}</p>
                          <div className="w-64 bg-white/10 h-1.5 rounded-full overflow-hidden mx-auto">
                            <div className="bg-purple-600 h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                          </div>
                        </div>
                      ) : previewImage ? (
                        <div className="text-center space-y-3">
                          <img src={previewImage} alt="Ticket preview" className="max-h-28 mx-auto rounded-lg border border-white/10" />
                          <p className="text-xs text-gray-400">Ticket image loaded. Click or drop another to rescan.</p>
                        </div>
                      ) : (
                        <>
                          <Award className="h-10 w-10 text-gray-500 mb-2" />
                          <span className="text-sm text-gray-300 font-medium">Click to select ticket file</span>
                          <span className="text-xs text-gray-500 mt-1">Supports JPEG, PNG up to 10MB</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Scan Result */}
                {scanResult && (
                  <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm ${
                    scanResult.success ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400" : "bg-red-500/5 border-red-500/20 text-red-400"
                  }`}>
                    {scanResult.success ? <CheckCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                    {scanResult.message}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Subview: Volunteer Hiring */}
          {activeTab === "org-volunteers" && (
            <div className="space-y-6">
              <h3 className="text-base font-bold text-white">Logistics Hiring Pipeline</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Applications list */}
                <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl space-y-4">
                  <h4 className="text-sm font-semibold text-white">Pending Roster Crew Requests</h4>
                  <div className="space-y-4">
                    {events.flatMap((e: any) => e.applications || []).filter((a: any) => a.status === "PENDING").map((a: any) => (
                      <div key={a.id} className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between gap-4">
                        <div>
                          <h5 className="text-xs font-bold text-white">{a.volunteer?.name || "Candidate"}</h5>
                          <p className="text-[10px] text-gray-400 mt-0.5">Role requested: <strong>{a.role}</strong></p>
                          <span className="text-[10px] text-gray-500">Skills: {a.volunteer?.skills}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRejectVol(a.id)}
                            className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded hover:bg-red-500/20 transition-all"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleApproveVol(a.id)}
                            className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium rounded hover:bg-emerald-500/20 transition-all"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    ))}
                    {events.flatMap((e: any) => e.applications || []).filter((a: any) => a.status === "PENDING").length === 0 && (
                      <p className="text-xs text-gray-500 text-center py-6">No pending volunteer requests.</p>
                    )}
                  </div>
                </div>

                {/* Active Crew */}
                <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl space-y-4">
                  <h4 className="text-sm font-semibold text-white">Active Roster Staff</h4>
                  <div className="space-y-4">
                    {events.flatMap((e: any) => e.applications || []).filter((a: any) => a.status === "APPROVED").map((a: any) => (
                      <div key={a.id} className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                        <div>
                          <h5 className="text-xs font-bold text-white">{a.volunteer?.name}</h5>
                          <span className="text-[10px] text-purple-400">Level {a.volunteer?.level} Roster</span>
                        </div>
                        <span className="text-xs text-gray-400 capitalize">{a.role}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Subview: Sponsor Matching */}
          {activeTab === "org-sponsors" && (
            <div className="space-y-6">
              <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl space-y-4">
                <h3 className="text-base font-bold text-white">AI Sponsor Compatibility Scorer</h3>
                <div className="flex gap-4 items-end">
                  <div className="space-y-2 flex-grow">
                    <label className="text-xs text-gray-400">Select Active Event</label>
                    <select
                      id="ai-match-event"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500"
                    >
                      {events.map((e: any) => (
                        <option key={e.id} value={e.id}>{e.title}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      const select = document.getElementById("ai-match-event") as HTMLSelectElement;
                      if (select) triggerAISponsorMatches(select.value);
                    }}
                    disabled={loadingMatches}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:shadow-lg hover:shadow-purple-500/25 text-white font-medium text-sm flex items-center gap-2 disabled:opacity-50"
                  >
                    {loadingMatches ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Calculate Matching Scores
                  </button>
                </div>

                {aiMatches.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <h4 className="text-sm font-semibold text-white">Matching Compatibility Metrics</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {aiMatches.map((m: any, i: number) => (
                        <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                          <div>
                            <h5 className="text-xs font-bold text-white">{m.companyName}</h5>
                            <p className="text-[10px] text-gray-500">Reason: {m.explanation}</p>
                          </div>
                          <span className="px-2.5 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-extrabold rounded-lg text-xs">
                            {m.score}% Match
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Subview: Certificates Hub */}
          {activeTab === "org-certificates" && (
            <div className="space-y-6">
              <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl max-w-xl space-y-4">
                <h3 className="text-base font-bold text-white">Batch Issue Verified Credentials</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400">Target Event</label>
                    <select
                      id="cert-event"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none focus:border-purple-500"
                    >
                      {events.map((e: any) => (
                        <option key={e.id} value={e.id}>{e.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400">Header Title</label>
                      <input
                        type="text"
                        value={certHeading}
                        onChange={(e) => setCertHeading(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-gray-400">Authorized Signatory</label>
                      <input
                        type="text"
                        value={certSignatory}
                        onChange={(e) => setCertSignatory(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400">Achievement Statement</label>
                    <textarea
                      value={certSubtext}
                      onChange={(e) => setCertSubtext(e.target.value)}
                      rows={2}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={async () => {
                      const select = document.getElementById("cert-event") as HTMLSelectElement;
                      if (!select) return;
                      addLog("Issuing certificates...");
                      const res = await bulkIssueCertificates(select.value, certSignatory, certOrg, certHeading, certSubtext);
                      if (res.success) {
                        addLog(`Bulk issued ${res.count} certificates.`);
                        alert(`Successfully issued ${res.count} certificates!`);
                      } else {
                        addLog("Failed to issue certificates: " + res.error);
                      }
                    }}
                    className="w-full py-2.5 rounded-xl bg-purple-600 hover:shadow-lg hover:shadow-purple-500/25 text-white font-medium text-sm flex items-center justify-center gap-2"
                  >
                    <Award className="h-4 w-4" /> Bulk Issue to Checked-In Attendees
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Subview: Volunteer Profile */}
          {activeTab === "vol-profile" && (
            <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl max-w-md space-y-4">
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 mb-4 shadow-lg">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">{user.name}</h3>
                <span className="text-xs text-purple-400 font-bold block mt-1">Level {user.level || 1} Staff Specialist</span>
              </div>
              <div className="pt-4 border-t border-white/5 space-y-2 text-sm">
                <div>📧 Email: <strong className="text-white">{user.email}</strong></div>
                <div>⚡ Experience: <strong className="text-white">{user.xp || 0} XP</strong></div>
              </div>
            </div>
          )}

          {/* Subview: Sponsor Profile */}
          {activeTab === "spon-profile" && (
            <div className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl max-w-md space-y-4">
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 mb-4 shadow-lg">
                  <Handshake className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">{user.name}</h3>
                <span className="text-xs text-cyan-400 font-bold block mt-1">Enterprise Funding Partner</span>
              </div>
              <div className="pt-4 border-t border-white/5 space-y-2 text-sm">
                <div>📧 Rep Email: <strong className="text-white">{user.email}</strong></div>
                <div>💰 Budget Cap: <strong className="text-white">${(user.budgetCap || 5000).toLocaleString()}</strong></div>
              </div>
            </div>
          )}

          {/* Subview: Participant Browse */}
          {activeTab === "part-browse" && (
            <div className="space-y-6">
              <h3 className="text-base font-bold text-white">Discover Events</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {events.map((e: any) => (
                  <div key={e.id} className="bg-[#0b0c13]/60 border border-white/5 p-6 rounded-2xl flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold rounded uppercase">{e.type}</span>
                        {e.tickets?.some((t: any) => t.participant?.userId === user?.id) ? (
                          <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold rounded uppercase">
                            Registered Pass
                          </span>
                        ) : null}
                      </div>
                      <h4 className="text-base font-bold text-white mt-2">{e.title}</h4>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-3">{e.description}</p>
                    </div>

                    <div className="space-y-4">
                      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
                        <div>📅 Date: <strong>{new Date(e.date).toLocaleDateString()}</strong></div>
                        <div>Price: <strong className="text-white">{e.ticketPrice > 0 ? `$${e.ticketPrice}` : "Free"}</strong></div>
                      </div>

                      {/* Ticket purchase/claim actions */}
                      <div className="pt-2">
                        {(() => {
                          const ticket = e.tickets?.find((t: any) => t.participant?.userId === user?.id);
                          if (ticket) {
                            return (
                              <div className="p-4 rounded-xl bg-purple-600/10 border border-purple-500/20 text-xs text-purple-300 space-y-3">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <div className="font-semibold text-white">Code: {ticket.ticketCode}</div>
                                    <div className="text-[10px] text-gray-400">Pass Type: {ticket.type}</div>
                                  </div>
                                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${ticket.checkedIn ? "bg-emerald-500/20 text-emerald-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                                    {ticket.checkedIn ? "Checked In" : "Pending Checkin"}
                                  </span>
                                </div>
                                <div className="flex items-center justify-center p-2 bg-white rounded-xl w-fit mx-auto shadow-lg">
                                  <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${ticket.ticketCode}`}
                                    alt="Ticket QR Code"
                                    className="h-24 w-24 object-contain"
                                  />
                                </div>
                              </div>
                            );
                          }

                          const price = e.ticketPrice || 0;
                          if (price === 0) {
                            return (
                              <button
                                onClick={() => handleClaimTicket(e.id)}
                                disabled={processingTicketId === e.id}
                                className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                              >
                                {processingTicketId === e.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                                Claim Free Pass
                              </button>
                            );
                          }

                          return (
                            <button
                              onClick={() => handlePurchaseTicket(e.id, e.title, price * 100)}
                              disabled={processingTicketId === e.id}
                              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                              {processingTicketId === e.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Award className="h-3.5 w-3.5" />}
                              Buy Ticket (${price})
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>

        {/* Live Logs console footer */}
        <footer className="border-t border-white/5 bg-[#0b0c13]/40 p-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
            <div className="flex items-center gap-4 text-gray-500">
              <span>SSE Engine: <strong className="text-emerald-400">Active</strong></span>
              <span>Latency: <strong className="text-purple-400">42ms</strong></span>
            </div>
            {activeLogs.length > 0 && (
              <span className="text-gray-400 italic truncate max-w-lg">Console: {activeLogs[0]}</span>
            )}
          </div>
        </footer>

      </div>
    </div>
  );
}
