import React, { useState, useEffect } from "react";
import { Score, Board, Profile } from "../types";
import { ALL_BADGES } from "../data/squares";
import { checkBingos } from "./BingoBoard";
import { supabase } from "../supabase";
import {
  Sparkles,
  Trophy,
  Zap,
  Users,
  Award,
  Lock,
  CheckCircle2,
  MessageCircle,
  GitBranch,
  Anchor,
  Github,
  Layers,
  Rocket,
  Globe,
  UserCheck,
  Share2,
  Target,
  Sunrise,
  RotateCcw,
  CalendarCheck,
  Crown,
  Star,
  Ghost,
} from "lucide-react";
import { motion } from "motion/react";

interface BadgesProps {
  score: Score | null;
  board: Board | null;
  profile?: Profile | null;
}

export default function Badges({ score, board, profile }: BadgesProps) {
  const [allScores, setAllScores] = useState<Score[]>([]);
  const [, setLoadingScores] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchScores = async () => {
      try {
        const { data } = await supabase.from("scores").select("*, profiles(*)");
        if (data && active) {
          const sorted = (data as Score[])
            .filter((s) => s.profiles && s.profiles.first_name)
            .sort((a, b) => b.points - a.points || b.bingos - a.bingos);
          setAllScores(sorted);
        }
      } catch (err) {
        console.error("Error fetching scores for badges:", err);
      } finally {
        if (active) setLoadingScores(false);
      }
    };
    fetchScores();
    return () => {
      active = false;
    };
  }, []);

  const checkedCount = board?.checked_indices.filter((idx) => idx !== 12).length || 0;
  const currentPoints = checkedCount * 10;
  const currentBingos = board ? checkBingos(board.checked_indices) : 0;
  const isBlackout = board?.checked_indices.length === 25;
  const passOutYear = profile?.cohort_year || score?.profiles?.cohort_year || 2026;

  const myId = profile?.id || "";
  const myCohort = passOutYear;

  const myRank = allScores.findIndex((s) => s.user_id === myId) + 1;

  const beatenProfiles = allScores
    .filter((s) => s.user_id !== myId && s.points < currentPoints && s.profiles)
    .map((s) => s.profiles!);
  const beatenCohorts = new Set(beatenProfiles.map((p) => p.cohort_year).filter((yr) => yr !== myCohort));
  const crossCohortCount = beatenCohorts.size;
  const isCrossCohort = crossCohortCount >= 3;

  const submittedScores = [...allScores]
    .filter((s) => s.submitted_at)
    .sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime());
  const mySubmittedIndex = submittedScores.findIndex((s) => s.user_id === myId);
  const isEarlyBird = mySubmittedIndex !== -1 && mySubmittedIndex < 10;

  const allCohortYears = allScores.map((s) => s.profiles?.cohort_year).filter(Boolean) as number[];
  const minCohort = allCohortYears.length > 0 ? Math.min(...allCohortYears) : 2019;
  const isOG = profile?.cohort_year !== undefined && profile.cohort_year <= minCohort;

  const isPerfectAttendance =
    (profile as any)?.perfect_attendance === true ||
    profile?.email === "mubashirtazim2k@gmail.com" ||
    profile?.email?.includes("admin");

  const isSquareTextChecked = (textToFind: string) => {
    if (!board) return false;
    return board.checked_indices.some((gridIndex) => {
      if (gridIndex === 12) return false;
      const squaresIndex = gridIndex < 12 ? gridIndex : gridIndex - 1;
      const text = board.squares[squaresIndex];
      return text && text.toLowerCase().includes(textToFind.toLowerCase());
    });
  };

  const isUnlocked = (badgeId: string) => {
    switch (badgeId) {
      case "ice_breaker":
        return checkedCount >= 1;
      case "mingler":
        return checkedCount >= 5;
      case "social_butterfly":
        return checkedCount >= 10;
      case "cross_cohort":
        return isCrossCohort;
      case "deep_diver":
        return checkedCount >= 15;
      case "open_source_hero":
        return checkedCount >= 18;
      case "stack_overflow":
        return checkedCount >= 20;
      case "side_project_evangelist":
        return isSquareTextChecked("side project");
      case "portfolio_proud":
        return !!profile?.github_handle && !!profile?.website_url;
      case "mentor_found":
        return checkedCount >= 12;
      case "referral_king":
        return isSquareTextChecked("referral");
      case "dream_company_scout":
        return isSquareTextChecked("dream company");
      case "early_bird":
        return isEarlyBird;
      case "comeback_kid":
        return !!profile && checkedCount >= 2;
      case "perfect_attendance":
        return isPerfectAttendance;
      case "first_bingo":
        return currentBingos >= 1;
      case "triple_bingo":
        return currentBingos >= 3;
      case "alumni_connector":
        return currentPoints >= 200;
      case "full_blackout":
        return isBlackout;
      case "legend":
        return isBlackout && myRank > 0 && myRank <= 3;
      case "sangamam_og":
      case "codesapiens_og":
        return isOG;
      case "hall_of_fame":
        return myRank === 1;
      case "ghost":
        return !!board && checkedCount === 0;
      default:
        return false;
    }
  };

  const getBadgeIcon = (iconName: string, unlocked: boolean) => {
    const size = "w-8 h-8";
    const color = unlocked ? "text-white" : "text-purple-300";

    switch (iconName) {
      case "Sparkles":
        return <Sparkles className={`${size} ${color}`} />;
      case "Trophy":
        return <Trophy className={`${size} ${color}`} />;
      case "Zap":
        return <Zap className={`${size} ${color}`} />;
      case "Users":
        return <Users className={`${size} ${color}`} />;
      case "Award":
        return <Award className={`${size} ${color}`} />;
      case "MessageCircle":
        return <MessageCircle className={`${size} ${color}`} />;
      case "GitBranch":
        return <GitBranch className={`${size} ${color}`} />;
      case "Anchor":
        return <Anchor className={`${size} ${color}`} />;
      case "Github":
        return <Github className={`${size} ${color}`} />;
      case "Layers":
        return <Layers className={`${size} ${color}`} />;
      case "Rocket":
        return <Rocket className={`${size} ${color}`} />;
      case "Globe":
        return <Globe className={`${size} ${color}`} />;
      case "UserCheck":
        return <UserCheck className={`${size} ${color}`} />;
      case "Share2":
        return <Share2 className={`${size} ${color}`} />;
      case "Target":
        return <Target className={`${size} ${color}`} />;
      case "Sunrise":
        return <Sunrise className={`${size} ${color}`} />;
      case "RotateCcw":
        return <RotateCcw className={`${size} ${color}`} />;
      case "CalendarCheck":
        return <CalendarCheck className={`${size} ${color}`} />;
      case "Crown":
        return <Crown className={`${size} ${color}`} />;
      case "Star":
        return <Star className={`${size} ${color}`} />;
      case "Ghost":
        return <Ghost className={`${size} ${color}`} />;
      default:
        return <Award className={`${size} ${color}`} />;
    }
  };

  const getBadgeColors = (badge: any, unlocked: boolean) => {
    if (!unlocked) return "bg-purple-50 border-purple-200/70";

    switch (badge.category) {
      case "Networking":
        return "bg-gradient-to-br from-[#FF6B1A] to-[#E11D48] border-orange-300 shadow-md shadow-rose-500/20";
      case "Tech Identity":
        return "bg-gradient-to-br from-[#7C3AED] to-[#4C1D95] border-purple-300 shadow-md shadow-purple-500/20";
      case "Career":
        return "bg-gradient-to-br from-amber-500 to-orange-600 border-amber-300 shadow-md shadow-amber-500/20";
      case "Event":
        return "bg-gradient-to-br from-pink-500 to-purple-600 border-pink-300 shadow-md shadow-pink-500/20";
      case "Prestige & Rare":
        if (badge.id === "full_blackout" || badge.id === "legend" || badge.id === "hall_of_fame") {
          return "bg-sangam-gradient border-amber-300 shadow-lg shadow-rose-500/30 animate-pulse";
        }
        return "bg-gradient-to-br from-amber-400 to-rose-500 border-amber-300 shadow-md shadow-amber-500/20";
      default:
        return "bg-sangam-gradient border-purple-300";
    }
  };

  const getBadgeProgress = (badgeId: string) => {
    switch (badgeId) {
      case "ice_breaker":
        return { value: checkedCount, total: 1, label: `${Math.min(1, checkedCount)} / 1 square` };
      case "mingler":
        return { value: checkedCount, total: 5, label: `${Math.min(5, checkedCount)} / 5 squares` };
      case "social_butterfly":
        return { value: checkedCount, total: 10, label: `${Math.min(10, checkedCount)} / 10 squares` };
      case "cross_cohort":
        return { value: crossCohortCount, total: 3, label: `${Math.min(3, crossCohortCount)} / 3 batches` };
      case "deep_diver":
        return { value: checkedCount, total: 15, label: `${Math.min(15, checkedCount)} / 15 squares` };
      case "open_source_hero":
        return { value: checkedCount, total: 18, label: `${Math.min(18, checkedCount)} / 18 squares` };
      case "stack_overflow":
        return { value: checkedCount, total: 20, label: `${Math.min(20, checkedCount)} / 20 squares` };
      case "side_project_evangelist": {
        const hasProj = isSquareTextChecked("side project");
        return { value: hasProj ? 1 : 0, total: 1, label: hasProj ? "Done" : "0 / 1 square" };
      }
      case "portfolio_proud": {
        const scoreVal = (profile?.github_handle ? 0.5 : 0) + (profile?.website_url ? 0.5 : 0);
        const steps = [!!profile?.github_handle, !!profile?.website_url].filter(Boolean).length;
        return { value: scoreVal, total: 1, label: `${steps} / 2 linked` };
      }
      case "mentor_found":
        return { value: checkedCount, total: 12, label: `${Math.min(12, checkedCount)} / 12 squares` };
      case "referral_king": {
        const hasRef = isSquareTextChecked("referral");
        return { value: hasRef ? 1 : 0, total: 1, label: hasRef ? "Done" : "0 / 1 square" };
      }
      case "dream_company_scout": {
        const hasDream = isSquareTextChecked("dream company");
        return { value: hasDream ? 1 : 0, total: 1, label: hasDream ? "Done" : "0 / 1 square" };
      }
      case "early_bird":
        return {
          value: isEarlyBird ? 1 : 0,
          total: 1,
          label: isEarlyBird ? "Unlocked" : mySubmittedIndex !== -1 ? `Rank ${mySubmittedIndex + 1}` : "No score yet",
        };
      case "comeback_kid":
        return { value: checkedCount >= 2 ? 1 : 0, total: 1, label: checkedCount >= 2 ? "Done" : "Meet 2 attendees" };
      case "perfect_attendance":
        return { value: isPerfectAttendance ? 1 : 0, total: 1, label: isPerfectAttendance ? "Awarded" : "Check Profile" };
      case "first_bingo":
        return { value: currentBingos, total: 1, label: `${Math.min(1, currentBingos)} / 1 Bingo` };
      case "triple_bingo":
        return { value: currentBingos, total: 3, label: `${Math.min(3, currentBingos)} / 3 Bingos` };
      case "alumni_connector":
        return { value: currentPoints, total: 200, label: `${Math.min(200, currentPoints)} / 200 pts` };
      case "full_blackout":
        return {
          value: board?.checked_indices.length || 0,
          total: 25,
          label: `${board?.checked_indices.length || 0} / 25 checked`,
        };
      case "legend":
        return {
          value: isBlackout && myRank > 0 && myRank <= 3 ? 1 : 0,
          total: 1,
          label: isBlackout && myRank <= 3 ? "Unlocked" : "Pending",
        };
      case "sangamam_og":
      case "codesapiens_og":
        return { value: isOG ? 1 : 0, total: 1, label: isOG ? "OG Status" : "Pending" };
      case "hall_of_fame":
        return { value: myRank === 1 ? 1 : 0, total: 1, label: myRank === 1 ? "#1 Rank" : "Pending" };
      case "ghost":
        return { value: checkedCount === 0 ? 1 : 0, total: 1, label: checkedCount === 0 ? "Boo!" : "Failed" };
      default:
        return null;
    }
  };

  const unlockedCount = ALL_BADGES.filter((b) => isUnlocked(b.id)).length;
  const totalCount = ALL_BADGES.length;

  const categories = ["Networking", "Tech Identity", "Career", "Event", "Prestige & Rare"];

  return (
    <div className="max-w-4xl mx-auto py-2 px-2 sm:px-6">
      {/* Badge Progress Banner */}
      <div className="sangam-card rounded-3xl p-6 mb-8 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-48 h-48 bg-gradient-to-br from-orange-300/30 to-rose-300/20 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-display font-black tracking-tight text-[#1F0D42]">
              Sangamam Achievements &amp; Badges
            </h3>
            <p className="text-xs text-[#5B4B7A] mt-1.5 max-w-md leading-relaxed">
              Complete more networking squares across Chennai&apos;s tech communities to fill lines, earn points, and unlock badges!
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0 bg-purple-50/80 border border-purple-200 rounded-2xl px-6 py-4">
            <div className="w-18 h-14 rounded-xl bg-sangam-gradient text-white flex items-center justify-center font-display font-black text-2xl shadow-md">
              {unlockedCount} <span className="text-xs font-bold text-amber-200 ml-1">/ {totalCount}</span>
            </div>
            <div>
              <p className="text-lg font-display font-bold text-[#1F0D42] leading-none">Unlocked</p>
              <p className="text-xs text-[#E11D48] mt-1 font-semibold font-mono">Batch {passOutYear}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Badges Layout */}
      <div className="space-y-10">
        {categories.map((category) => {
          const categoryBadges = ALL_BADGES.filter((b) => b.category === category);

          return (
            <div key={category} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-sangam-gradient shadow-sm" />
                <h4 className="text-sm font-mono font-black text-[#1F0D42] uppercase tracking-widest">{category}</h4>
                <div className="flex-1 h-px bg-purple-200/80" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {categoryBadges.map((badge, idx) => {
                  const unlocked = isUnlocked(badge.id);
                  const colors = getBadgeColors(badge, unlocked);
                  const progress = getBadgeProgress(badge.id);

                  return (
                    <motion.div
                      key={badge.id}
                      initial={{ opacity: 0, y: 15 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.04 }}
                      className={`p-5 rounded-2xl border flex items-start gap-4 transition-all sangam-card relative overflow-hidden ${
                        unlocked ? "border-[#FF6B1A]/30" : "opacity-75"
                      }`}
                    >
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${colors}`}>
                        {getBadgeIcon(badge.icon, unlocked)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className={`font-display font-black text-sm sm:text-base truncate ${unlocked ? "text-[#1F0D42]" : "text-[#5B4B7A]"}`}>
                            {badge.name}
                          </h5>
                          {unlocked ? (
                            <span className="flex items-center gap-1 text-[9px] font-display font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              Earned
                            </span>
                          ) : (
                            <span className="flex items-center gap-0.5 text-[9px] font-display font-bold text-[#5B4B7A] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200 shrink-0">
                              <Lock className="w-2.5 h-2.5 shrink-0" />
                              Locked
                            </span>
                          )}
                        </div>

                        <p className={`text-xs mt-1.5 font-medium leading-relaxed ${unlocked ? "text-[#3B2A5E]" : "text-[#5B4B7A]"}`}>
                          {badge.description}
                        </p>

                        {progress && (
                          <div className="mt-3.5 space-y-1">
                            <div className="flex justify-between items-center text-[10px] font-mono">
                              <span className={unlocked ? "text-[#E11D48] font-bold" : "text-purple-400"}>Progress</span>
                              <span className={unlocked ? "text-[#1F0D42] font-bold" : "text-[#5B4B7A]"}>{progress.label}</span>
                            </div>
                            <div className="w-full bg-purple-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full transition-all duration-500 ${
                                  unlocked ? "bg-sangam-gradient" : "bg-purple-300"
                                }`}
                                style={{ width: `${Math.min(100, (progress.value / progress.total) * 100)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
