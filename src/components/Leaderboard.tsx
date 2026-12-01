import React, { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { Score, Profile } from "../types";
import { useToast } from "./Toast";
import { Trophy, Medal, Search, Users, Linkedin, Github, RefreshCw, Mail, Globe, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SangamamEmblem } from "./SangamamBrand";

interface LeaderboardProps {
  currentUserId: string;
}

export default function Leaderboard({ currentUserId }: LeaderboardProps) {
  const [scores, setScores] = useState<Score[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"ranks" | "connections">("ranks");
  const [loading, setLoading] = useState(true);
  const [cohortFilter, setCohortFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    fetchScores();
    fetchConnections();

    const channel = supabase
      .channel("leaderboard-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "scores" },
        () => {
          fetchScores(false);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => {
          fetchScores(false);
          fetchConnections();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "connections" },
        () => {
          fetchConnections();
        }
      )
      .subscribe();

    return () => {
      if (channel) {
        supabase.removeChannel?.(channel);
        channel.unsubscribe?.();
      }
    };
  }, [cohortFilter]);

  const fetchScores = async (showLoading = true) => {
    if (showLoading) setLoading(true);

    try {
      let query = supabase.from("scores").select("*, profiles(*)");

      if (cohortFilter !== "all") {
        query = query.eq("profiles.cohort_year", Number(cohortFilter));
      }

      const { data, error } = await query;

      if (error) {
        showToast("Error loading leaderboard: " + error.message, "error");
      } else if (data) {
        const sortedData = (data as Score[])
          .filter((score) => score.profiles && score.profiles.first_name)
          .sort((a, b) => b.points - a.points || b.bingos - a.bingos);

        setScores(sortedData);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const fetchConnections = async () => {
    try {
      const { data, error } = await supabase
        .from("connections")
        .select("*, profiles!connections_connected_user_id_fkey(*)")
        .eq("user_id", currentUserId);

      if (error) {
        console.error("Error fetching connections:", error);
      } else if (data) {
        const mappedData = data.map((item: any) => {
          const profileKey = Object.keys(item).find((k) => k.startsWith("profiles"));
          const profileObj = profileKey ? item[profileKey] : null;
          return { ...item, profiles: profileObj };
        });
        setConnections(mappedData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredScores = scores.filter((score) => {
    if (!searchQuery.trim()) return true;
    const search = searchQuery.toLowerCase();
    const fullName = `${score.profiles?.first_name} ${score.profiles?.last_name}`.toLowerCase();
    const company = (score.profiles?.company || "").toLowerCase();
    const role = (score.profiles?.current_role || "").toLowerCase();
    return fullName.includes(search) || company.includes(search) || role.includes(search);
  });

  const filteredConnections = connections.filter((conn) => {
    const profile = conn.profiles;
    if (!profile) return false;

    if (cohortFilter !== "all" && profile.cohort_year !== Number(cohortFilter)) {
      return false;
    }

    if (!searchQuery.trim()) return true;
    const search = searchQuery.toLowerCase();
    const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.toLowerCase();
    const company = (profile.company || "").toLowerCase();
    const role = (profile.current_role || "").toLowerCase();
    return fullName.includes(search) || company.includes(search) || role.includes(search);
  });

  const getRankBadge = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-amber-500 animate-bounce" />;
    if (index === 1) return <Medal className="w-5 h-5 text-slate-400" />;
    if (index === 2) return <Medal className="w-5 h-5 text-orange-500" />;
    return <span className="font-display font-bold text-xs text-[#5B4B7A]">{index + 1}</span>;
  };

  return (
    <div className="max-w-4xl mx-auto py-2 px-2 sm:px-6">
      {/* Tab Selector */}
      <div className="flex bg-white/80 border border-purple-200/70 p-1.5 rounded-2xl mb-6 max-w-md mx-auto shadow-sm">
        <button
          onClick={() => setActiveTab("ranks")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "ranks"
              ? "bg-sangam-gradient text-white shadow-md shadow-rose-500/20 font-black"
              : "text-[#5B4B7A] hover:text-[#1F0D42]"
          }`}
        >
          <Trophy className="w-4 h-4 shrink-0" />
          Ranks
        </button>
        <button
          onClick={() => setActiveTab("connections")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "connections"
              ? "bg-sangam-gradient text-white shadow-md shadow-rose-500/20 font-black"
              : "text-[#5B4B7A] hover:text-[#1F0D42]"
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          Connections ({connections.length})
        </button>
      </div>

      {/* Search and Filters */}
      <div className="sangam-card rounded-3xl p-4 sm:p-5 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#7C3AED]">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === "ranks"
                ? "Search attendees, communities, companies, or roles..."
                : "Search your connections..."
            }
            className="w-full pl-10 pr-4 py-2.5 bg-purple-50/50 border border-purple-200 text-[#1F0D42] placeholder-purple-300 rounded-xl focus:outline-none focus:border-[#E11D48] focus:ring-2 focus:ring-[#E11D48]/15 transition-all text-sm font-medium"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={cohortFilter}
            onChange={(e) => setCohortFilter(e.target.value)}
            className="w-full md:w-44 px-4 py-2.5 bg-purple-50/60 border border-purple-200 text-[#1F0D42] rounded-xl focus:outline-none focus:border-[#E11D48] transition-all text-sm font-medium appearance-none cursor-pointer"
          >
            <option value="all">All Batches</option>
            {[2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030].map((year) => (
              <option key={year} value={year}>
                Batch {year}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              fetchScores(true);
              fetchConnections();
            }}
            className="p-2.5 rounded-xl border border-purple-200 bg-purple-50/60 hover:bg-purple-100 transition-all text-[#7C3AED] cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Leaderboard Table / Connections Grid */}
      <div className="sangam-card rounded-3xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#1F0D42] via-[#4C1D95] to-[#9F1239] px-6 py-4.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {activeTab === "ranks" ? (
              <Trophy className="w-5 h-5 text-amber-300" />
            ) : (
              <Users className="w-5 h-5 text-amber-300" />
            )}
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-white">
              {activeTab === "ranks" ? "Sangamam Leaderboard" : "My Scanned Connections"}
            </h3>
          </div>
          <span className="text-[10px] font-display font-bold uppercase bg-white/15 text-amber-200 border border-white/25 px-3 py-1 rounded-full animate-pulse">
            Realtime Live
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-[#E11D48] border-t-transparent rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <SangamamEmblem className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[#5B4B7A] text-sm font-medium">
              {activeTab === "ranks" ? "Retrieving active rankings..." : "Retrieving connections..."}
            </p>
          </div>
        ) : activeTab === "connections" ? (
          filteredConnections.length === 0 ? (
            <div className="text-center py-20 px-4">
              <Users className="w-12 h-12 text-purple-300 mx-auto mb-3" />
              <h4 className="text-base font-display font-bold text-[#1F0D42]">No Connections Found</h4>
              <p className="text-[#5B4B7A] text-xs mt-1 max-w-sm mx-auto">
                {connections.length === 0
                  ? "Scan other attendees' personal QR codes on the Bingo Board tab to log them here and unlock social links!"
                  : "No connections match your current filters."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 sm:p-6 bg-purple-50/30">
              {filteredConnections.map((conn) => {
                const profile = conn.profiles as Profile;
                if (!profile) return null;
                const formattedDate = new Date(conn.created_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <motion.div
                    key={conn.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-purple-200/70 rounded-2xl p-4.5 flex flex-col justify-between hover:border-[#E11D48]/40 shadow-sm transition-all group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-sangam-gradient text-white flex items-center justify-center font-display font-bold text-base shrink-0 shadow-sm">
                            {profile.avatar_initials || "CS"}
                          </div>
                          <div>
                            <h4 className="text-sm font-display font-bold text-[#1F0D42] leading-tight">
                              {profile.first_name} {profile.last_name}
                            </h4>
                            <span className="inline-block mt-1 text-[10px] bg-purple-50 text-[#4C1D95] font-mono px-2 py-0.5 rounded-md border border-purple-200">
                              Batch {profile.cohort_year}
                            </span>
                          </div>
                        </div>

                        <span className="text-[10px] text-[#5B4B7A] font-mono flex items-center gap-1 shrink-0 bg-purple-50 px-2 py-1 rounded-lg">
                          <Calendar className="w-3 h-3 text-[#E11D48]" />
                          {formattedDate}
                        </span>
                      </div>

                      <div className="mt-4 text-xs text-[#5B4B7A] pl-2 border-l-2 border-[#FF6B1A]/50 py-0.5">
                        {profile.current_role ? (
                          <div>
                            <p className="font-semibold text-[#1F0D42] leading-snug">{profile.current_role}</p>
                            {profile.company && (
                              <p className="text-[#5B4B7A] text-[11px] mt-0.5">{profile.company}</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-purple-400 italic">Sangamam Attendee</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-3.5 border-t border-purple-100">
                      <div className="flex items-center gap-2 text-xs">
                        {profile.email && (
                          <a
                            href={`mailto:${profile.email}`}
                            className="hover:text-[#E11D48] flex items-center gap-1 transition-colors text-[#5B4B7A] bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-100"
                            title={profile.email}
                          >
                            <Mail className="w-3.5 h-3.5 text-[#7C3AED]" />
                            <span className="text-[10px] max-w-[120px] truncate">{profile.email}</span>
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {profile.linkedin_handle && (
                          <a
                            href={`https://linkedin.com/in/${profile.linkedin_handle}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#1F0D42] p-1.5 transition-colors bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl flex items-center gap-1.5 text-[11px] font-bold font-display"
                          >
                            <Linkedin className="w-4 h-4 text-[#0A66C2] shrink-0" />
                            LinkedIn
                          </a>
                        )}
                        {profile.github_handle && (
                          <a
                            href={`https://github.com/${profile.github_handle}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#1F0D42] p-1.5 transition-colors bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl flex items-center gap-1.5 text-[11px] font-bold font-display"
                          >
                            <Github className="w-4 h-4 text-[#1F0D42] shrink-0" />
                            GitHub
                          </a>
                        )}
                        {profile.website_url && (
                          <a
                            href={profile.website_url.startsWith("http") ? profile.website_url : `https://${profile.website_url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#1F0D42] p-1.5 transition-colors bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl flex items-center gap-1.5 text-[11px] font-bold font-display"
                            title="Website"
                          >
                            <Globe className="w-4 h-4 text-[#E11D48] shrink-0" />
                            Web
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        ) : filteredScores.length === 0 ? (
          <div className="text-center py-20 px-4">
            <Users className="w-12 h-12 text-purple-300 mx-auto mb-3" />
            <h4 className="text-base font-display font-bold text-[#1F0D42]">No Attendees Ranked Yet</h4>
            <p className="text-[#5B4B7A] text-xs mt-1 max-w-sm mx-auto">
              {cohortFilter !== "all"
                ? `Be the first Batch ${cohortFilter} member to mark a square and claim a spot on the leaderboard!`
                : "No attendee has marked any square yet. Be the first to start the board and get on top!"}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="bg-purple-50/70 border-b border-purple-100 text-[#5B4B7A] text-[10px] uppercase font-display font-bold tracking-wider">
                    <th className="py-4 px-6 text-center w-16">Rank</th>
                    <th className="py-4 px-4">Attendee</th>
                    <th className="py-4 px-4 text-center w-28">Batch</th>
                    <th className="py-4 px-4">Role / Community / Org</th>
                    <th className="py-4 px-4 text-center w-28">Checked</th>
                    <th className="py-4 px-4 text-center w-24">Bingos</th>
                    <th className="py-4 px-6 text-right w-28">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-100">
                  <AnimatePresence>
                    {filteredScores.map((score, index) => {
                      const isSelf = score.user_id === currentUserId;
                      const profile = score.profiles!;

                      return (
                        <motion.tr
                          key={score.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className={`transition-colors group hover:bg-purple-50/50 ${
                            isSelf ? "bg-rose-50/60 font-semibold border-l-4 border-[#E11D48]" : ""
                          }`}
                        >
                          <td className="py-4 px-6 text-center">
                            <div className="flex items-center justify-center">{getRankBadge(index)}</div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-sangam-gradient text-white flex items-center justify-center font-display font-bold text-sm shrink-0 shadow-xs">
                                {profile.avatar_initials || "CS"}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-display font-bold text-[#1F0D42]">
                                    {profile.first_name} {profile.last_name}
                                  </span>
                                  {isSelf && (
                                    <span className="text-[9px] bg-sangam-gradient text-white px-2 py-0.5 rounded-md font-display font-black uppercase tracking-wider">
                                      Me
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2.5 mt-1 text-[#5B4B7A]">
                                  {profile.linkedin_handle && (
                                    <a
                                      href={`https://linkedin.com/in/${profile.linkedin_handle}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="hover:text-[#0A66C2] transition-colors"
                                    >
                                      <Linkedin className="w-3.5 h-3.5" />
                                    </a>
                                  )}
                                  {profile.github_handle && (
                                    <a
                                      href={`https://github.com/${profile.github_handle}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="hover:text-[#1F0D42] transition-colors"
                                    >
                                      <Github className="w-3.5 h-3.5" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-4 text-center">
                            <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-display font-bold bg-purple-50 text-[#4C1D95] border border-purple-200/70">
                              {profile.cohort_year}
                            </span>
                          </td>

                          <td className="py-4 px-4 text-[#5B4B7A] text-xs">
                            {profile.current_role ? (
                              <div>
                                <p className="font-semibold text-[#1F0D42]">{profile.current_role}</p>
                                {profile.company && <p className="text-[#5B4B7A] mt-0.5">{profile.company}</p>}
                              </div>
                            ) : (
                              <span className="text-purple-400 italic">Sangamam Attendee</span>
                            )}
                          </td>

                          <td className="py-4 px-4 text-center font-bold text-[#1F0D42] text-sm">
                            {score.squares_checked}
                          </td>

                          <td className="py-4 px-4 text-center font-bold text-amber-600 text-sm">
                            {score.bingos > 0 ? (
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-lg border border-amber-200">
                                {score.bingos}
                              </span>
                            ) : (
                              "0"
                            )}
                          </td>

                          <td className="py-4 px-6 text-right font-display font-black text-sangam-gradient text-base">
                            {score.points} <span className="text-[10px] font-bold text-[#5B4B7A]">pts</span>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Card List View */}
            <div className="block md:hidden divide-y divide-purple-100">
              <AnimatePresence>
                {filteredScores.map((score, index) => {
                  const isSelf = score.user_id === currentUserId;
                  const profile = score.profiles!;

                  return (
                    <motion.div
                      key={score.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`p-5 transition-colors flex flex-col gap-3.5 relative ${
                        isSelf ? "bg-rose-50/60 border-l-4 border-[#E11D48]" : "hover:bg-purple-50/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center shrink-0 bg-purple-50 rounded-lg">
                            {getRankBadge(index)}
                          </div>

                          <div className="w-10 h-10 rounded-xl bg-sangam-gradient text-white flex items-center justify-center font-display font-bold text-sm shrink-0">
                            {profile.avatar_initials || "CS"}
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-sm font-display font-bold text-[#1F0D42] leading-none">
                                {profile.first_name} {profile.last_name}
                              </span>
                              {isSelf && (
                                <span className="text-[8px] bg-sangam-gradient text-white px-1.5 py-0.5 rounded-md font-display font-black uppercase tracking-wider leading-none">
                                  Me
                                </span>
                              )}
                            </div>
                            <span className="inline-block mt-1 text-[10px] bg-purple-50 text-[#4C1D95] font-mono px-2 py-0.5 rounded-md border border-purple-200/70">
                              Batch {profile.cohort_year}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 bg-purple-50 px-3.5 py-1.5 rounded-xl border border-purple-200/70">
                          <p className="font-display font-black text-[#E11D48] text-base leading-none">
                            {score.points}
                          </p>
                          <span className="text-[8px] font-bold text-[#5B4B7A] uppercase tracking-widest leading-none mt-0.5 block">
                            pts
                          </span>
                        </div>
                      </div>

                      <div className="text-[#5B4B7A] text-xs px-1">
                        {profile.current_role ? (
                          <div>
                            <p className="font-semibold text-[#1F0D42] leading-snug">{profile.current_role}</p>
                            {profile.company && (
                              <p className="text-[#5B4B7A] text-[11px] mt-0.5">{profile.company}</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-purple-400 italic">Sangamam Attendee</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-purple-100">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-[10px] bg-purple-50 border border-purple-200/70 text-[#4C1D95] px-2.5 py-1 rounded-lg">
                            <span className="font-bold text-[#1F0D42]">{score.squares_checked}</span> squares
                          </span>
                          {score.bingos > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 rounded-lg">
                              <Trophy className="w-3 h-3 text-amber-500" />
                              <span className="font-bold">{score.bingos}</span> {score.bingos === 1 ? "line" : "lines"}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[#5B4B7A]">
                          {profile.linkedin_handle && (
                            <a
                              href={`https://linkedin.com/in/${profile.linkedin_handle}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg"
                            >
                              <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                            </a>
                          )}
                          {profile.github_handle && (
                            <a
                              href={`https://github.com/${profile.github_handle}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg"
                            >
                              <Github className="w-4 h-4 text-[#1F0D42]" />
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
