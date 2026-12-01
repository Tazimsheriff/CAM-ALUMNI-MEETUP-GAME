import React from "react";
import { motion } from "motion/react";
import { Calendar, Clock, MapPin } from "lucide-react";

/**
 * Compact DevCarnival + Chennai Sangamam emblem for spinners and the Bingo Free Center square.
 */
export function SangamamEmblem({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="sangamGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF6B1A" />
          <stop offset="52%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#sangamGrad)" fillOpacity="0.14" stroke="url(#sangamGrad)" strokeWidth="4" />
      {/* Confetti / Celebration Sparks */}
      <path d="M60 16 L60 26" stroke="#FF6B1A" strokeWidth="4" strokeLinecap="round" />
      <path d="M36 22 L42 30" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
      <path d="M84 22 L78 30" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" />
      <circle cx="28" cy="36" r="3" fill="#F59E0B" />
      <circle cx="92" cy="36" r="3" fill="#EC4899" />

      {/* Stylized DC / Confluence Arcs */}
      <path
        d="M34 44 H50 C62 44 68 51 68 62 C68 73 62 80 50 80 H34 V44 Z"
        stroke="#1F0D42"
        strokeWidth="6.5"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M88 49 C82 43 72 43 66 50 C60 57 60 67 66 74 C72 81 82 81 88 75"
        stroke="url(#sangamGrad)"
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Confluence Wave */}
      <path
        d="M28 92 Q60 82 92 92"
        stroke="#F59E0B"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * DevCarnival Header Lockup matching the top of the poster.
 */
export function DevCarnivalLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <SangamamEmblem className={compact ? "w-9 h-9" : "w-11 h-11"} />
      <div className="text-left">
        <div className={`font-display font-black tracking-tight text-[#1F0D42] leading-none ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
          DevCarnival
        </div>
        <div className="text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-[#5B4B7A] mt-0.5">
          The Community Tech Conference
        </div>
      </div>
    </div>
  );
}

const PARTICIPATING_COMMUNITIES = [
  { name: "Tamil Nadu Java User Group", dot: "bg-orange-500" },
  { name: "AI GEEKS", dot: "bg-sky-500" },
  { name: "Sapien Campus", dot: "bg-purple-600" },
  { name: "She Builds Chennai", dot: "bg-rose-500" },
  { name: "Digital Dreamers Den", dot: "bg-blue-600" },
  { name: "Chennai React.JS", dot: "bg-cyan-500" },
];

/**
 * Full Chennai Sangamam Hero Banner styled after the official event poster.
 */
export function SangamamBanner() {
  return (
    <div className="flex flex-col items-center justify-center text-center pt-2 pb-4 px-2">
      {/* DevCarnival Top Lockup */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <DevCarnivalLockup />
      </motion.div>

      {/* PRE-CONFERENCE Pill with side hairlines */}
      <div className="flex items-center gap-3 w-full max-w-sm mt-4">
        <div className="h-px flex-1 bg-purple-300/60" />
        <span className="px-4 py-1 rounded-full bg-purple-100/90 border border-purple-200 text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-[#4C1D95] shadow-sm">
          Pre-Conference
        </span>
        <div className="h-px flex-1 bg-purple-300/60" />
      </div>

      {/* Main Title: Chennai Sangamam */}
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.08, type: "spring", stiffness: 120, damping: 14 }}
        className="relative mt-3"
      >
        {/* Decorative rays (left purple, right gold) */}
        <svg className="hidden sm:block absolute -left-9 top-1 w-7 h-7 text-[#4C1D95]" viewBox="0 0 32 32" fill="none">
          <path d="M24 12 L10 6 M22 18 L6 18 M24 24 L12 28" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg className="hidden sm:block absolute -right-9 top-10 w-7 h-7 text-[#F59E0B]" viewBox="0 0 32 32" fill="none">
          <path d="M8 12 L22 6 M10 18 L26 18 M8 24 L20 28" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>

        <h1 className="font-display font-black text-4xl sm:text-5xl tracking-tight text-[#1F0D42] leading-[0.95]">
          Chennai
        </h1>
        <h2 className="font-display font-black text-4xl sm:text-5xl tracking-tight text-sangam-gradient leading-[1.05] pb-1">
          Sangamam
        </h2>

        {/* Golden curved swoosh underline */}
        <svg className="w-52 sm:w-64 h-3 mx-auto -mt-1" viewBox="0 0 240 14" fill="none">
          <path
            d="M6 10 Q120 0 234 9"
            stroke="#F97316"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </motion.div>

      {/* Tagline */}
      <p className="font-display font-bold text-sm sm:text-base text-[#1F0D42] mt-2">
        A Community Confluence in Chennai
      </p>
      <p className="text-xs text-[#5B4B7A] max-w-md mt-1 leading-relaxed">
        Multiple tech communities. One day. A shared space to learn, build, and connect.
      </p>

      {/* Participating Communities */}
      <div className="mt-4 w-full max-w-lg">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="h-px flex-1 bg-purple-200/80" />
          <span className="text-[10px] font-display font-bold uppercase tracking-wider text-[#4C1D95]">
            Participating Communities
          </span>
          <div className="h-px flex-1 bg-purple-200/80" />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {PARTICIPATING_COMMUNITIES.map((c) => (
            <span
              key={c.name}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 border border-purple-200/70 shadow-xs text-[10px] font-semibold text-[#1F0D42]"
            >
              <span className={`w-2 h-2 rounded-full ${c.dot}`} />
              {c.name}
            </span>
          ))}
        </div>
      </div>

      {/* Event Details Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-[#1F0D42] bg-white/80 border border-purple-200/70 rounded-2xl px-4 py-2 shadow-sm">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
          Dec 5, 2026 (Sat)
        </span>
        <span className="text-purple-300 hidden sm:inline">|</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#E11D48]" />
          9:30 AM – 4:30 PM
        </span>
        <span className="text-purple-300 hidden sm:inline">|</span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#FF6B1A]" />
          Comcast Office, Chennai
        </span>
      </div>
    </div>
  );
}

/**
 * Chennai Skyline Footer Artwork inspired by the poster:
 * Marina Lighthouse, Central/Ripon red-brick clocktower, cable-stayed bridge, and sunset wave.
 */
export function ChennaiSkyline({ className = "h-24 sm:h-32" }: { className?: string }) {
  return (
    <div className={`relative w-full ${className} overflow-hidden shrink-0 mt-auto pointer-events-none select-none`}>
      <svg
        className="w-full h-full"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="skylineWave" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="35%" stopColor="#E11D48" />
            <stop offset="70%" stopColor="#FF6B1A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Soft background city silhouettes */}
        <path
          d="M0,160 L0,110 L40,110 L40,95 L75,95 L75,115 L120,115 L120,78 L165,78 L165,112 L220,112 L220,88 L265,88 L265,118 L340,118 L340,92 L390,92 L390,115 L520,115 L520,86 L560,86 L560,112 L880,112 L880,82 L930,82 L930,110 L1020,110 L1020,90 L1070,90 L1070,115 L1360,115 L1360,92 L1440,92 L1440,160 Z"
          fill="#DDD6FE"
          opacity="0.7"
        />

        {/* Marina Lighthouse (Left) */}
        <g transform="translate(80, 32)">
          <polygon points="14,18 26,18 32,102 8,102" fill="#FFFFFF" stroke="#9F1239" strokeWidth="1.5" />
          <polygon points="13,32 27,32 28,44 12,44" fill="#E11D48" />
          <polygon points="11,58 29,58 30,70 10,70" fill="#E11D48" />
          <polygon points="9,84 31,84 32,96 8,96" fill="#E11D48" />
          <rect x="13" y="10" width="14" height="9" rx="2" fill="#F59E0B" />
          <polygon points="11,10 20,2 29,10" fill="#1F0D42" />
        </g>

        {/* Chennai Central / Ripon Clocktower (Center) */}
        <g transform="translate(620, 26)">
          {/* Side wings */}
          <rect x="0" y="64" width="200" height="58" rx="3" fill="#EA580C" />
          <rect x="8" y="72" width="184" height="44" fill="#FB923C" opacity="0.35" />
          {/* Center clock tower */}
          <rect x="76" y="26" width="48" height="96" fill="#DC2626" />
          <polygon points="72,28 100,4 128,28" fill="#F59E0B" />
          <circle cx="100" cy="48" r="10" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2" />
          {/* Left & Right Minarets */}
          <rect x="26" y="42" width="20" height="80" fill="#DC2626" />
          <polygon points="24,44 36,28 48,44" fill="#F59E0B" />
          <rect x="154" y="42" width="20" height="80" fill="#DC2626" />
          <polygon points="152,44 164,28 176,44" fill="#F59E0B" />
        </g>

        {/* Cable-Stayed Bridge (Right) */}
        <g transform="translate(1060, 38)">
          <rect x="116" y="10" width="10" height="100" fill="#7C3AED" />
          <rect x="236" y="18" width="10" height="92" fill="#7C3AED" />
          {/* Stay cables */}
          <line x1="121" y1="14" x2="20" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="121" y1="14" x2="55" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="121" y1="14" x2="90" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="121" y1="14" x2="155" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="121" y1="14" x2="190" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="241" y1="22" x2="180" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="241" y1="22" x2="215" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="241" y1="22" x2="280" y2="88" stroke="#A78BFA" strokeWidth="2" />
          <line x1="241" y1="22" x2="320" y2="88" stroke="#A78BFA" strokeWidth="2" />
          {/* Bridge deck */}
          <rect x="0" y="86" width="380" height="8" fill="#4C1D95" />
        </g>

        {/* Foliage / Trees */}
        <path
          d="M0,160 L0,125 Q80,105 160,126 T340,122 T540,128 T760,120 T980,128 T1200,120 T1440,126 L1440,160 Z"
          fill="#2E1065"
          opacity="0.88"
        />

        {/* Flowing Sunset Wave */}
        <path
          d="M0,160 L0,136 Q320,115 680,138 T1440,124 L1440,160 Z"
          fill="url(#skylineWave)"
        />
      </svg>
    </div>
  );
}
