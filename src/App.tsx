import React, { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Profile, Board, Score } from "./types";
import { ToastProvider, useToast } from "./components/Toast";
import AuthScreen from "./components/AuthScreen";
import ProfileEdit from "./components/ProfileEdit";
import ProfileCard from "./components/ProfileCard";
import BingoBoard from "./components/BingoBoard";
import Leaderboard from "./components/Leaderboard";
import Badges from "./components/Badges";
import Connections from "./components/Connections";
import MemePopup from "./components/MemePopup";
import { SangamamEmblem, ChennaiSkyline } from "./components/SangamamBrand";
import {
  Grid,
  Trophy,
  Award,
  User,
  LogOut,
  HeartHandshake,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type Tab = "board" | "leaderboard" | "connections" | "badges" | "profile";

function AppContent() {
  const [session, setSession] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [score, setScore] = useState<Score | null>(null);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("board");
  const [profileSetupRequired, setProfileSetupRequired] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      if (currentSession) {
        fetchUserProfile(currentSession.user.id, currentSession.user.email);
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession((prevSession) => {
        const isSameUser = currentSession?.user?.id === prevSession?.user?.id;

        if (isSameUser && currentSession) {
          return currentSession;
        }

        if (currentSession) {
          setLoading(true);
          fetchUserProfile(currentSession.user.id, currentSession.user.email);
        } else {
          setProfile(null);
          setBoard(null);
          setScore(null);
          setProfileSetupRequired(false);
          setLoading(false);
        }
        return currentSession;
      });
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserProfile = async (userId: string, _email: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error && error.code !== "PGRST116") {
        showToast("Error fetching profile: " + error.message, "error");
        setLoading(false);
        return;
      }

      if (data && data.first_name) {
        setProfile(data as Profile);
        setProfileSetupRequired(false);
        await fetchBoardAndScore(userId);
      } else {
        setProfile((data as Profile) || null);
        setProfileSetupRequired(true);
        showToast("Welcome to Chennai Sangamam! Complete your profile to play.", "info");
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBoardAndScore = async (userId: string) => {
    try {
      const { data: boardData } = await supabase
        .from("boards")
        .select("*")
        .eq("user_id", userId)
        .single();
      if (boardData) setBoard(boardData as Board);

      const { data: scoreData } = await supabase
        .from("scores")
        .select("*")
        .eq("user_id", userId)
        .single();
      if (scoreData) setScore(scoreData as Score);
    } catch (err) {
      console.error("Error fetching board/score:", err);
    }
  };

  const handleProfileSaveSuccess = (updatedProfile: Profile) => {
    setProfile(updatedProfile);
    setProfileSetupRequired(false);
    fetchBoardAndScore(updatedProfile.id);
  };

  const handleScoreUpdate = (updatedScore: Score) => {
    setScore(updatedScore);
    supabase
      .from("boards")
      .select("*")
      .eq("user_id", session?.user.id)
      .single()
      .then(({ data }) => {
        if (data) setBoard(data as Board);
      });
  };

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    showToast("Logged out successfully.", "info");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-sangam">
        <div className="relative">
          <div className="w-14 h-14 border-4 border-[#E11D48] border-t-transparent rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <SangamamEmblem className="w-7 h-7" />
          </div>
        </div>
        <p className="text-[#1F0D42] font-display font-bold mt-4 tracking-wide text-sm animate-pulse">
          Loading Chennai Sangamam...
        </p>
      </div>
    );
  }

  if (!session) {
    return <AuthScreen onAuthSuccess={() => {}} />;
  }

  if (profileSetupRequired) {
    return (
      <div className="min-h-screen bg-sangam flex flex-col justify-between pt-8">
        <div className="flex-1">
          <ProfileEdit
            userId={session.user.id}
            userEmail={session.user.email}
            initialProfile={profile}
            isFirstTimeSetup={true}
            onSaveSuccess={handleProfileSaveSuccess}
          />
        </div>
        <ChennaiSkyline className="h-20 sm:h-28" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sangam flex flex-col pb-20 md:pb-0">
      {/* Frosted Light Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-purple-200/70 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Brand Block */}
          <div className="flex items-center gap-2.5">
            <SangamamEmblem className="w-10 h-10 shrink-0" />
            <div>
              <h1 className="text-base sm:text-lg font-display font-black text-[#1F0D42] flex items-center gap-1.5 leading-none">
                Chennai <span className="text-sangam-gradient">Sangamam</span>
              </h1>
              <p className="text-[9px] sm:text-[10px] text-[#5B4B7A] font-mono font-bold uppercase tracking-wider mt-0.5">
                DevCarnival • Dec 5, 2026
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex bg-purple-50/90 border border-purple-200/70 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab("board")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "board"
                  ? "bg-sangam-gradient text-white shadow-md shadow-rose-500/20"
                  : "text-[#5B4B7A] hover:text-[#1F0D42]"
              }`}
            >
              <Grid className="w-4 h-4" />
              Bingo Board
            </button>
            <button
              onClick={() => setActiveTab("leaderboard")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "leaderboard"
                  ? "bg-sangam-gradient text-white shadow-md shadow-rose-500/20"
                  : "text-[#5B4B7A] hover:text-[#1F0D42]"
              }`}
            >
              <Trophy className="w-4 h-4" />
              Leaderboard
            </button>
            <button
              onClick={() => setActiveTab("connections")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "connections"
                  ? "bg-sangam-gradient text-white shadow-md shadow-rose-500/20"
                  : "text-[#5B4B7A] hover:text-[#1F0D42]"
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              Connections
            </button>
            <button
              onClick={() => setActiveTab("badges")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "badges"
                  ? "bg-sangam-gradient text-white shadow-md shadow-rose-500/20"
                  : "text-[#5B4B7A] hover:text-[#1F0D42]"
              }`}
            >
              <Award className="w-4 h-4" />
              My Badges
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "profile"
                  ? "bg-sangam-gradient text-white shadow-md shadow-rose-500/20"
                  : "text-[#5B4B7A] hover:text-[#1F0D42]"
              }`}
            >
              <User className="w-4 h-4" />
              Profile
            </button>
          </nav>

          {/* User Account Controls */}
          <div className="flex items-center gap-3">
            {profile && (
              <div className="hidden md:flex items-center gap-2.5 pr-2.5 border-r border-purple-200/70">
                <div className="w-8.5 h-8.5 rounded-xl bg-sangam-gradient text-white flex items-center justify-center text-xs font-bold shadow-sm uppercase">
                  {profile.avatar_initials}
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-[#1F0D42] leading-none">
                    {profile.first_name} {profile.last_name}
                  </p>
                  <span className="inline-block mt-0.5 text-[9px] bg-purple-100 text-[#4C1D95] font-bold px-1.5 py-0.5 rounded border border-purple-200">
                    Batch {profile.cohort_year}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl text-[#5B4B7A] hover:text-[#E11D48] hover:bg-rose-50 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Body Viewport */}
      <main className="flex-1 py-6 pb-24 md:pb-8 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === "board" && profile && (
              <BingoBoard
                userId={session.user.id}
                profile={profile}
                onScoreUpdate={handleScoreUpdate}
              />
            )}

            {activeTab === "leaderboard" && (
              <Leaderboard currentUserId={session.user.id} />
            )}

            {activeTab === "connections" && (
              <Connections currentUserId={session.user.id} />
            )}

            {activeTab === "badges" && (
              <Badges score={score} board={board} profile={profile} />
            )}

            {activeTab === "profile" && profile && (
              <div className="max-w-2xl mx-auto space-y-6">
                <ProfileCard profile={profile} score={score} />
                <ProfileEdit
                  userId={session.user.id}
                  userEmail={session.user.email}
                  initialProfile={profile}
                  isFirstTimeSetup={false}
                  onSaveSuccess={(updated) => setProfile(updated)}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Desktop Skyline Footer */}
      <div className="hidden md:block">
        <ChennaiSkyline className="h-24" />
      </div>

      {/* Mobile Responsive Bottom Navigation Tab-Bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-purple-200/70 shadow-lg md:hidden flex justify-around items-center h-16 z-40 px-3">
        <button
          onClick={() => setActiveTab("board")}
          className={`flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors cursor-pointer ${
            activeTab === "board" ? "text-[#E11D48]" : "text-[#5B4B7A] hover:text-[#1F0D42]"
          }`}
        >
          <Grid className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold">Grid</span>
        </button>

        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors cursor-pointer ${
            activeTab === "leaderboard" ? "text-[#E11D48]" : "text-[#5B4B7A] hover:text-[#1F0D42]"
          }`}
        >
          <Trophy className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold">Ranks</span>
        </button>

        <button
          onClick={() => setActiveTab("connections")}
          className={`flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors cursor-pointer ${
            activeTab === "connections" ? "text-[#E11D48]" : "text-[#5B4B7A] hover:text-[#1F0D42]"
          }`}
        >
          <HeartHandshake className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold">Network</span>
        </button>

        <button
          onClick={() => setActiveTab("badges")}
          className={`flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors cursor-pointer ${
            activeTab === "badges" ? "text-[#E11D48]" : "text-[#5B4B7A] hover:text-[#1F0D42]"
          }`}
        >
          <Award className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold">Badges</span>
        </button>

        <button
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors cursor-pointer ${
            activeTab === "profile" ? "text-[#E11D48]" : "text-[#5B4B7A] hover:text-[#1F0D42]"
          }`}
        >
          <User className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold">Me</span>
        </button>
      </nav>
      <MemePopup />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
