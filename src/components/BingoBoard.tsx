import React, { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { Board, Profile, Score } from "../types";
import { BINGO_SQUARES } from "../data/squares";
import { useToast } from "./Toast";
import { Share2, RefreshCw, Trophy, Zap, Sparkles, Check, Flame, QrCode } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SangamamEmblem } from "./SangamamBrand";
import QRScannerModal from "./QRScannerModal";
import MyQRModal from "./MyQRModal";

interface BingoBoardProps {
  userId: string;
  profile: Profile;
  onScoreUpdate: (score: Score) => void;
}

export function checkBingos(checked: number[]): number {
  const lines = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],
    [0, 5, 10, 15, 20],
    [1, 6, 11, 16, 21],
    [2, 7, 12, 17, 22],
    [3, 8, 13, 18, 23],
    [4, 9, 14, 19, 24],
    [0, 6, 12, 18, 24],
    [4, 8, 12, 16, 20],
  ];

  let count = 0;
  for (const line of lines) {
    if (line.every((idx) => checked.includes(idx))) {
      count++;
    }
  }
  return count;
}

export default function BingoBoard({ userId, profile, onScoreUpdate }: BingoBoardProps) {
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [scanningGridIndex, setScanningGridIndex] = useState<number | null>(null);
  const [showMyQR, setShowMyQR] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrCreateBoard();
  }, [userId]);

  const fetchOrCreateBoard = async () => {
    setLoading(true);
    try {
      const { data: boardData, error: boardError } = await supabase
        .from("boards")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (boardError && boardError.code !== "PGRST116") {
        showToast("Error retrieving board: " + boardError.message, "error");
        setLoading(false);
        return;
      }

      if (boardData) {
        setBoard(boardData as Board);
        calculateAndPublishScore(boardData.checked_indices, boardData as Board);
      } else {
        await createNewBoard();
      }
    } catch (err: any) {
      showToast(err.message || "Failed to load board.", "error");
    } finally {
      setLoading(false);
    }
  };

  const shuffleSquares = (): string[] => {
    const shuffled = [...BINGO_SQUARES];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, 24);
  };

  const createNewBoard = async () => {
    setSaving(true);
    const shuffled = shuffleSquares();
    const initialChecked = [12];

    const newBoard: Partial<Board> = {
      user_id: userId,
      squares: shuffled,
      checked_indices: initialChecked,
      event_name: "DevCarnival: Chennai Sangamam",
    };

    try {
      const { error } = await supabase.from("boards").upsert(newBoard, { onConflict: "user_id" });
      if (error) {
        showToast("Error saving new board: " + error.message, "error");
      } else {
        const { data: boardData } = await supabase
          .from("boards")
          .select("*")
          .eq("user_id", userId)
          .single();

        if (boardData) {
          setBoard(boardData as Board);
          showToast("A fresh Sangamam Bingo board has been generated!", "success");
          await calculateAndPublishScore(initialChecked, boardData as Board);
        }
      }
    } catch (err: any) {
      showToast(err.message || "Failed to create board.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSquareClick = async (gridIndex: number) => {
    if (!board || saving) return;
    if (gridIndex === 12) {
      showToast("The center square is a Free Confluence Space!", "info");
      return;
    }

    const currentChecked = [...board.checked_indices];
    const indexLocation = currentChecked.indexOf(gridIndex);

    if (indexLocation > -1) {
      setSaving(true);
      const nextChecked = currentChecked.filter((idx) => idx !== gridIndex);
      const updatedBoard = { ...board, checked_indices: nextChecked };
      setBoard(updatedBoard);

      try {
        const { error } = await supabase.from("boards").upsert(
          {
            id: board.id,
            user_id: userId,
            squares: board.squares,
            checked_indices: nextChecked,
            event_name: board.event_name,
          },
          { onConflict: "user_id" }
        );

        if (error) {
          showToast("Error removing square: " + error.message, "error");
        } else {
          await calculateAndPublishScore(nextChecked, updatedBoard);
          showToast("Square unchecked successfully.", "info");
        }
      } catch (err: any) {
        showToast(err.message || "Failed to sync square.", "error");
      } finally {
        setSaving(false);
      }
    } else {
      setScanningGridIndex(gridIndex);
    }
  };

  const handleScanSuccess = async (scannedProfile: Profile) => {
    if (scanningGridIndex === null || !board) return;
    const gridIndex = scanningGridIndex;

    if (scannedProfile.id === userId) {
      showToast("You cannot scan your own QR code to check off your board!", "error");
      setScanningGridIndex(null);
      return;
    }

    setSaving(true);
    const currentChecked = [...board.checked_indices];
    if (currentChecked.includes(gridIndex)) {
      setScanningGridIndex(null);
      setSaving(false);
      return;
    }

    const nextChecked = [...currentChecked, gridIndex];
    const updatedBoard = { ...board, checked_indices: nextChecked };
    setBoard(updatedBoard);

    try {
      const { error } = await supabase.from("boards").upsert(
        {
          id: board.id,
          user_id: userId,
          squares: board.squares,
          checked_indices: nextChecked,
          event_name: board.event_name,
        },
        { onConflict: "user_id" }
      );

      if (error) {
        showToast("Error saving square connection: " + error.message, "error");
      } else {
        await supabase.from("connections").upsert(
          {
            user_id: userId,
            connected_user_id: scannedProfile.id,
          },
          { onConflict: "user_id,connected_user_id" }
        );

        await calculateAndPublishScore(nextChecked, updatedBoard);
        showToast(`Connected with ${scannedProfile.first_name}! Square marked successfully!`, "success");

        window.dispatchEvent(
          new CustomEvent("trigger-meme", {
            detail: {
              type: "scanned_others",
              otherName: `${scannedProfile.first_name} ${scannedProfile.last_name}`,
              squareText: getGridItem(gridIndex).text,
            },
          })
        );
      }
    } catch (err: any) {
      showToast(err.message || "Failed to save connection.", "error");
    } finally {
      setSaving(false);
      setScanningGridIndex(null);
    }
  };

  const calculateAndPublishScore = async (checked: number[], _currentBoard: Board) => {
    const squaresChecked = checked.filter((idx) => idx !== 12).length;
    const points = squaresChecked * 10;
    const bingos = checkBingos(checked);

    const scoreData: Partial<Score> = {
      user_id: userId,
      points,
      bingos,
      squares_checked: squaresChecked,
      submitted_at: new Date().toISOString(),
    };

    try {
      const { error } = await supabase.from("scores").upsert(scoreData, { onConflict: "user_id" });
      if (error) {
        console.error("Failed to update scores database:", error);
      } else {
        onScoreUpdate({
          ...scoreData,
          id: userId,
        } as Score);
      }
    } catch (err) {
      console.error("Score submission error:", err);
    }
  };

  const handleShare = () => {
    if (!board) return;
    const checkedCount = board.checked_indices.filter((idx) => idx !== 12).length;
    const pts = checkedCount * 10;
    const fullname = `${profile.first_name} ${profile.last_name}`;
    const shareMessage = `${fullname} scored ${pts} pts at DevCarnival: Chennai Sangamam Networking Bingo! #ChennaiSangamam #DevCarnival`;

    navigator.clipboard.writeText(shareMessage);
    showToast("LinkedIn sharing text copied to clipboard!", "success");
  };

  const getGridItem = (gridIndex: number): { text: string; isChecked: boolean } => {
    const isChecked = board?.checked_indices.includes(gridIndex) || false;

    if (gridIndex === 12) {
      return { text: "FREE CONFLUENCE SQUARE", isChecked: true };
    }

    const squaresIndex = gridIndex < 12 ? gridIndex : gridIndex - 1;
    const text = board?.squares[squaresIndex] || "";
    return { text, isChecked };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[#E11D48] border-t-transparent rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <SangamamEmblem className="w-8 h-8" />
          </div>
        </div>
        <p className="text-[#5B4B7A] font-display font-semibold tracking-wide">
          Syncing Bingo card with Chennai Sangamam...
        </p>
      </div>
    );
  }

  const checkedCount = board?.checked_indices.filter((idx) => idx !== 12).length || 0;
  const currentPoints = checkedCount * 10;
  const currentBingos = board ? checkBingos(board.checked_indices) : 0;

  return (
    <div className="max-w-4xl mx-auto py-2 px-2 sm:px-6">
      {/* Visual Title Header with Tile Count Badges */}
      <div className="mb-6 text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-black tracking-tight text-[#1F0D42] flex items-center justify-center sm:justify-start gap-2">
            Sangamam Networking Bingo <span className="text-[#FF6B1A]">✨</span>
          </h2>
          <p className="text-xs text-[#5B4B7A] mt-1 font-medium">
            Meet developers across communities, scan their QR codes, check off squares &amp; climb the leaderboard!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-orange-50 text-[#C2410C] border border-orange-200">
            🎓 16 Student Memes
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-50 text-[#BE123C] border border-rose-200">
            💻 24 Dev Memes
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-purple-50 text-[#5B21B6] border border-purple-200">
            🎲 40 Total Tiles
          </span>
        </div>
      </div>

      {/* Top Interactive Score Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="sangam-card rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-100 text-[#FF6B1A] flex items-center justify-center border border-orange-200">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-2xl font-display font-black text-[#1F0D42]">{currentPoints} pts</p>
            <p className="text-[10px] font-display font-bold text-[#5B4B7A] uppercase tracking-wider">My Current Score</p>
          </div>
        </div>

        <div className="sangam-card rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-[#D97706] flex items-center justify-center border border-amber-200">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-display font-black text-[#1F0D42]">{currentBingos} Lines</p>
            <p className="text-[10px] font-display font-bold text-[#5B4B7A] uppercase tracking-wider">Active Bingos</p>
          </div>
        </div>

        <div className="sangam-card rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-[#7C3AED] flex items-center justify-center border border-purple-200">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-display font-black text-[#1F0D42]">{checkedCount}/24</p>
            <p className="text-[10px] font-display font-bold text-[#5B4B7A] uppercase tracking-wider">Connections Logged</p>
          </div>
        </div>
      </div>

      {/* Main Bingo Grid */}
      <div className="sangam-card rounded-3xl p-4 sm:p-6 mb-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-100/30 via-transparent to-orange-100/20 pointer-events-none" />

        <div className="grid grid-cols-5 gap-1.5 sm:gap-3 sm:aspect-square max-w-2xl mx-auto relative z-10">
          {Array.from({ length: 25 }).map((_, gridIndex) => {
            const { text, isChecked } = getGridItem(gridIndex);
            const isCenter = gridIndex === 12;

            return (
              <motion.button
                key={gridIndex}
                onClick={() => handleSquareClick(gridIndex)}
                whileHover={{ scale: isCenter ? 1.03 : 1.02 }}
                whileTap={{ scale: isCenter ? 0.97 : 0.98 }}
                className={`relative rounded-xl flex flex-col items-center justify-center p-1 sm:p-2.5 text-center transition-all cursor-pointer overflow-hidden border min-h-[75px] sm:min-h-0 ${
                  isCenter
                    ? "bg-gradient-to-br from-amber-50 via-rose-50 to-purple-100 border-[#E11D48] text-[#1F0D42] shadow-md shadow-rose-500/15"
                    : isChecked
                    ? "bingo-sangam-active text-white font-semibold"
                    : "bg-white/95 border-purple-200/80 hover:bg-purple-50/70 hover:border-[#FF6B1A] text-[#1F0D42] shadow-xs"
                }`}
                id={`bingo-cell-${gridIndex}`}
              >
                <span
                  className={`absolute top-1 left-1.5 text-[7px] sm:text-[9px] font-display font-bold ${
                    isCenter ? "text-[#E11D48]" : isChecked ? "text-amber-200" : "text-purple-400"
                  }`}
                >
                  {gridIndex + 1}
                </span>

                <div className="w-full h-full flex flex-col items-center justify-center pt-1 sm:pt-2">
                  {isCenter ? (
                    <div className="flex flex-col items-center justify-center">
                      <SangamamEmblem className="w-7 h-7 sm:w-14 sm:h-14 mb-0.5" />
                      <span className="text-[6px] sm:text-[9px] font-display font-black tracking-widest text-sangam-gradient uppercase">
                        SANGAMAM FREE
                      </span>
                    </div>
                  ) : (
                    <span className="text-[7px] sm:text-[9px] md:text-[11px] leading-tight font-semibold tracking-tight line-clamp-4">
                      {text}
                    </span>
                  )}
                </div>

                {isChecked && !isCenter && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute bottom-0.5 right-0.5 bg-white text-[#E11D48] rounded-full p-0.5 shadow-md"
                  >
                    <Check className="w-2 h-2 sm:w-3 sm:h-3 stroke-[3]" />
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Grid Controls */}
      <div className="flex flex-col sm:flex-row justify-center items-center gap-3.5 mb-8">
        <button
          onClick={() => setShowMyQR(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-6 bg-sangam-gradient hover:brightness-105 text-white font-display font-black uppercase text-xs tracking-wider rounded-2xl shadow-lg shadow-rose-500/20 transition-all active:scale-[0.98] cursor-pointer"
        >
          <QrCode className="w-4 h-4" />
          Show My QR Code
        </button>

        <button
          onClick={handleShare}
          className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-6 bg-[#1F0D42] hover:bg-[#2E1065] text-white font-display font-bold uppercase text-xs tracking-wider rounded-2xl shadow-md transition-all active:scale-[0.98] cursor-pointer"
        >
          <Share2 className="w-4 h-4 text-amber-300" />
          Share Score to LinkedIn
        </button>

        <button
          onClick={createNewBoard}
          disabled={saving}
          className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-6 bg-white border border-purple-200 text-[#1F0D42] hover:bg-purple-50 font-display font-bold uppercase text-xs tracking-wider rounded-2xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-[#E11D48] ${saving ? "animate-spin" : ""}`} />
          Generate New Board
        </button>
      </div>

      {/* Rules Notice */}
      <div className="bg-purple-50/90 border border-purple-200 rounded-2xl p-4 text-xs text-[#4C1D95] flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#FF6B1A] shrink-0 mt-0.5 animate-pulse" />
        <div>
          <span className="font-bold text-[#1F0D42]">Sangamam Mingle Rules:</span> Walk around and meet folks from all 6 participating communities! Tap any square on your board and scan their personal QR code to check it off. Complete rows, columns, or diagonals to claim{" "}
          <span className="font-extrabold uppercase text-[#E11D48]">Bingo!</span>
        </div>
      </div>

      {/* QR Modals */}
      <AnimatePresence>
        {scanningGridIndex !== null && (
          <QRScannerModal
            isOpen={scanningGridIndex !== null}
            onClose={() => setScanningGridIndex(null)}
            onScanSuccess={handleScanSuccess}
            squareText={getGridItem(scanningGridIndex).text}
          />
        )}

        {showMyQR && (
          <MyQRModal
            isOpen={showMyQR}
            onClose={() => setShowMyQR(false)}
            profile={profile}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
