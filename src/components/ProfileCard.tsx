import React from "react";
import { Profile } from "../types";
import { Linkedin, Github, Globe, Briefcase, Mail, Award } from "lucide-react";
import { motion } from "motion/react";

interface ProfileCardProps {
  profile: Profile;
  score?: { points: number; bingos: number; squares_checked: number } | null;
}

export default function ProfileCard({ profile, score }: ProfileCardProps) {
  const {
    first_name,
    last_name,
    cohort_year,
    current_role,
    company,
    email,
    linkedin_handle,
    github_handle,
    website_url,
    avatar_initials,
  } = profile;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="sangam-card rounded-3xl overflow-hidden"
    >
      {/* Sunset Gradient Header Block */}
      <div className="h-18 bg-sangam-gradient relative" />

      <div className="px-6 pb-6 relative">
        {/* Profile Avatar */}
        <div className="absolute -top-10 left-6 w-20 h-20 rounded-2xl bg-white p-1 shadow-xl border border-purple-200">
          <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#1F0D42] to-[#4C1D95] text-white flex items-center justify-center font-display font-black text-2xl tracking-wider">
            {avatar_initials || (first_name && last_name ? `${first_name[0]}${last_name[0]}`.toUpperCase() : "CS")}
          </div>
        </div>

        {/* Batch Badge */}
        <div className="flex justify-end pt-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-[#4C1D95] font-display font-bold text-xs rounded-full border border-purple-200 shadow-xs">
            <Award className="w-3.5 h-3.5 text-[#E11D48]" />
            {cohort_year ? `Batch ${cohort_year}` : "Attendee"}
          </span>
        </div>

        {/* Profile Info */}
        <div className="mt-4">
          <h3 className="text-xl font-display font-black text-[#1F0D42] leading-tight">
            {first_name || "Chennai"} {last_name || "Sangamam"}
          </h3>
          {profile.bio && (
            <p className="text-xs text-[#3B2A5E] mt-2 bg-purple-50/70 p-2.5 rounded-xl border border-purple-100 leading-relaxed italic">
              &ldquo;{profile.bio}&rdquo;
            </p>
          )}
          <p className="text-sm font-semibold text-[#1F0D42] mt-2.5 flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-[#7C3AED] shrink-0" />
            {current_role ? (
              <span>
                {current_role} {company && <span className="text-[#5B4B7A] font-normal">at</span>} {company}
              </span>
            ) : (
              <span className="text-purple-400 font-normal italic">No role specified yet</span>
            )}
          </p>
          <p className="text-xs font-medium text-[#5B4B7A] mt-1 flex items-center gap-1.5 font-mono">
            <Mail className="w-3.5 h-3.5 text-[#E11D48]" />
            {email}
          </p>
        </div>

        {/* Gameplay Stats */}
        {score && (
          <div className="grid grid-cols-3 gap-3 my-5 p-3.5 bg-purple-50/70 rounded-2xl border border-purple-100 text-center">
            <div>
              <p className="text-2xl font-display font-black text-[#FF6B1A]">{score.points}</p>
              <p className="text-[10px] uppercase tracking-wider font-display font-bold text-[#5B4B7A] mt-0.5">Points</p>
            </div>
            <div>
              <p className="text-2xl font-display font-black text-[#E11D48]">{score.bingos}</p>
              <p className="text-[10px] uppercase tracking-wider font-display font-bold text-[#5B4B7A] mt-0.5">Bingos</p>
            </div>
            <div>
              <p className="text-2xl font-display font-black text-[#7C3AED]">{score.squares_checked}</p>
              <p className="text-[10px] uppercase tracking-wider font-display font-bold text-[#5B4B7A] mt-0.5">Checked</p>
            </div>
          </div>
        )}

        {/* Contact links / handles */}
        <div className="flex gap-2 mt-5 border-t border-purple-100 pt-4 justify-center sm:justify-start">
          {linkedin_handle && (
            <a
              href={`https://linkedin.com/in/${linkedin_handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-all text-[#0A66C2]"
              title={`LinkedIn: ${linkedin_handle}`}
            >
              <Linkedin className="w-5 h-5" />
            </a>
          )}
          {github_handle && (
            <a
              href={`https://github.com/${github_handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-all text-[#1F0D42]"
              title={`GitHub: ${github_handle}`}
            >
              <Github className="w-5 h-5" />
            </a>
          )}
          {website_url && (
            <a
              href={website_url.startsWith("http") ? website_url : `https://${website_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-all text-[#E11D48]"
              title="Personal Website"
            >
              <Globe className="w-5 h-5" />
            </a>
          )}
          {!linkedin_handle && !github_handle && !website_url && (
            <p className="text-xs text-purple-400 italic py-1">Add professional links in &ldquo;Edit Profile&rdquo;!</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
