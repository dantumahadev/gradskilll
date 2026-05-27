"use client";

import Link from "next/link";
import { 
  Sparkles, 
  Users, 
  Handshake, 
  HelpCircle, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Award, 
  BarChart3, 
  Globe 
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#030303] text-gray-100 overflow-hidden">
      
      {/* Drifting Background Glow Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-900/10 blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-900/10 blur-[120px] pointer-events-none animate-pulse-glow" style={{ animationDelay: "2s" }} />

      {/* Floating Dot Grid Texture */}
      <div className="absolute inset-0 bg-dot-texture opacity-30 pointer-events-none" />

      {/* Header / Navigation */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-pink-600 shadow-neon">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            EventSphere <span className="text-purple-500 font-extrabold">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link 
            href="/sign-in" 
            className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link 
            href="/sign-up" 
            className="px-4 py-2 text-sm font-medium bg-white text-black hover:bg-white/90 rounded-xl transition-all font-semibold"
          >
            Launch App
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-400 text-xs font-medium mb-8">
          <Zap className="h-3 w-3" /> Powered by OpenAI & Vercel AI SDK
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto mb-6 leading-tight">
          Enterprise Event Logistics,{" "}
          <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
            Supercharged by AI
          </span>
        </h1>

        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          The unified, multi-sided ecosystem connecting organizers, student volunteers, corporate sponsors, and participants with automated matching, real-time sync, and crisp digital credentialing.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Link
            href="/sign-up"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:shadow-neon transition-all flex items-center justify-center gap-2 group"
          >
            Create Your Account <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="#explore"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-medium border border-white/10 transition-all flex items-center justify-center"
          >
            Explore Ecosystem
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto mb-24">
          {[
            { value: "98%", label: "Match Accuracy" },
            { value: "140K+", label: "Checked-in Users" },
            { value: "$2.4M+", label: "Sponsorships Secured" },
            { value: "< 42ms", label: "Real-time Sync Latency" }
          ].map((stat, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl text-center">
              <div className="text-3xl md:text-4xl font-extrabold text-white mb-2">{stat.value}</div>
              <div className="text-xs text-gray-400 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Feature Grid */}
        <section id="explore" className="text-left max-w-6xl mx-auto pt-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4">Multi-Sided Platform Modules</h2>
            <p className="text-gray-400 text-lg">Four roles. One unified database. Instant coordination.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Module 1: Organizer */}
            <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/5 rounded-full blur-2xl group-hover:bg-purple-600/10 transition-all" />
              <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Event Organizers</h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Configure budgets, launch task boards, recruit volunteers, scan QR codes at check-in desks, and bulk stamp HTML5 Canvas certificates to verified attendees.
              </p>
              <ul className="text-xs text-gray-500 space-y-2 mb-6">
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-purple-500" /> AI-powered description generator</li>
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-purple-500" /> Real-time check-in validation</li>
              </ul>
            </div>

            {/* Module 2: Volunteer */}
            <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-600/5 rounded-full blur-2xl group-hover:bg-pink-600/10 transition-all" />
              <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400 mb-6">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Student Volunteers</h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Build professional resumes, view event duty postings, apply to organizers, manage tasks via drag-and-drop Kanban, earn XP, and level up.
              </p>
              <ul className="text-xs text-gray-500 space-y-2 mb-6">
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-pink-500" /> Active XP Leaderboard</li>
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-pink-500" /> Task board completion rewards</li>
              </ul>
            </div>

            {/* Module 3: Sponsor */}
            <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-600/5 rounded-full blur-2xl group-hover:bg-cyan-600/10 transition-all" />
              <div className="h-12 w-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-6">
                <Handshake className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Corporate Sponsors</h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Connect with tech hackathons and creative workshops matching target industries, fund projects securely through Stripe, and chat live with organizers.
              </p>
              <ul className="text-xs text-gray-500 space-y-2 mb-6">
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-cyan-500" /> AI compatibility matchmaking scoring</li>
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-cyan-500" /> Instant messaging with Typing indicator</li>
              </ul>
            </div>

            {/* Module 4: Participant */}
            <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-2xl group-hover:bg-blue-600/10 transition-all" />
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-6">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Attendees & Participants</h3>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Browse directories, claim admission tickets, download unique QR codes, check schedules, and verify generated excellence credentials.
              </p>
              <ul className="text-xs text-gray-500 space-y-2 mb-6">
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-blue-500" /> Dynamic QR Code Admission Tickets</li>
                <li className="flex items-center gap-2"><Zap className="h-3 w-3 text-blue-500" /> High-DPI Canvas Certificate Downloader</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 text-center text-sm text-gray-500 relative z-10">
        <p>&copy; 2026 EventSphere AI. All Rights Reserved. SSL Secured Connection.</p>
      </footer>
    </div>
  );
}
