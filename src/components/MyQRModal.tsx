import React from "react";
import { X, QrCode, Sparkles } from "lucide-react";
import { Profile } from "../types";
import { motion } from "motion/react";

interface MyQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
}

export default function MyQRModal({ isOpen, onClose, profile }: MyQRModalProps) {
  if (!isOpen) return null;

  // Keep cs_alum: prefix for backwards-compatible QR scanning
  const qrData = `cs_alum:${profile.id}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F0D42]/65 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="sangam-card w-full max-w-sm rounded-3xl p-6 relative overflow-hidden text-center shadow-2xl"
      >
        <div className="absolute -top-12 -left-12 w-28 h-28 rounded-full bg-orange-300/25 blur-xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-28 h-28 rounded-full bg-purple-300/25 blur-xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-purple-100 text-[#5B4B7A] hover:text-[#1F0D42] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center gap-1.5 mb-5 mt-2">
          <div className="w-10 h-10 rounded-xl bg-sangam-gradient flex items-center justify-center text-white mb-1.5 shadow-md">
            <QrCode className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-display font-black text-[#1F0D42]">My Sangamam QR</h3>
          <p className="text-xs text-[#E11D48] font-mono uppercase tracking-widest flex items-center gap-1 font-bold">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Chennai Sangamam ID
          </p>
        </div>

        <div className="relative mx-auto bg-white p-4 rounded-2xl inline-block shadow-lg border-4 border-[#1F0D42] select-none">
          <img
            src={qrUrl}
            alt={`${profile.first_name}'s Sangamam QR Code`}
            referrerPolicy="no-referrer"
            className="w-48 h-48 block"
          />
        </div>

        <div className="mt-5 space-y-1">
          <h4 className="text-lg font-display font-bold text-[#1F0D42]">
            {profile.first_name} {profile.last_name}
          </h4>
          <p className="text-xs text-[#5B4B7A] font-medium">
            {profile.current_role || "Chennai Sangamam Attendee"}
          </p>
          <p className="text-[10px] text-[#4C1D95] bg-purple-50 inline-block px-2.5 py-0.5 rounded-full font-mono border border-purple-200 font-bold mt-1">
            {profile.company || "Community Member"}
          </p>
        </div>

        <p className="text-[11px] text-[#5B4B7A] leading-relaxed mt-4 border-t border-purple-100 pt-3">
          Show this QR code to fellow attendees you connect with! They can tap any matching square on their board to scan and log the connection.
        </p>
      </motion.div>
    </div>
  );
}
