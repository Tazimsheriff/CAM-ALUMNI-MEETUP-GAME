import React, { useState, useEffect, useRef } from "react";
import jsQR from "jsqr";
import { supabase } from "../supabase";
import { Profile } from "../types";
import {
  X,
  Camera,
  QrCode,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (profile: Profile) => void;
  squareText: string;
}

export default function QRScannerModal({
  isOpen,
  onClose,
  onScanSuccess,
  squareText,
}: QRScannerModalProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanningActive, setScanningActive] = useState(false);
  const [successScan, setSuccessScan] = useState<Profile | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);

  // Handle Camera initialization and QR scanning loop
  useEffect(() => {
    if (isOpen && !successScan) {
      setCameraError(null);
      setIsDecoding(true);
      
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: "environment" } })
        .then((mediaStream) => {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
            videoRef.current.setAttribute("playsinline", "true"); // required to play inline on iOS
            videoRef.current.play().catch((err) => {
              console.log("Webcam play interrupted or aborted gracefully:", err);
            });
            setScanningActive(true);
          }
        })
        .catch((err) => {
          console.warn("Camera getUserMedia blocked or unavailable in this iframe environment:", err);
          setCameraError(
            "Camera access is blocked by browser security inside the preview frame. Click 'Open in New Tab' at the top-right of the preview window to scan using your phone/webcam!"
          );
          setScanningActive(false);
        });
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, successScan]);

  // jsQR decoding loop
  useEffect(() => {
    if (scanningActive && isOpen && !successScan) {
      const scanFrame = () => {
        if (!videoRef.current || !canvasRef.current || !scanningActive) {
          requestRef.current = requestAnimationFrame(scanFrame);
          return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");

        if (video.readyState === video.HAVE_ENOUGH_DATA && context) {
          canvas.width = 300;
          canvas.height = 300;
          
          // Draw video frame to canvas
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          
          // Attempt QR decoding
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });

          if (code) {
            const rawData = code.data.trim();
            console.log("Successfully decoded QR Code:", rawData);
            
            // Extract Alum ID or Email from scanned data
            let lookupIdOrEmail = rawData;
            if (rawData.startsWith("cs_alum:")) {
              lookupIdOrEmail = rawData.replace("cs_alum:", "");
            }

            handleLookupAndSuccess(lookupIdOrEmail);
            return; // Exit loop on success
          }
        }

        requestRef.current = requestAnimationFrame(scanFrame);
      };

      requestRef.current = requestAnimationFrame(scanFrame);
    }

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [scanningActive, isOpen, successScan]);

  const stopCamera = () => {
    setScanningActive(false);
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleLookupAndSuccess = async (idOrEmail: string) => {
    stopCamera();
    setIsDecoding(false);
    
    try {
      // Lookup profile in DB
      let query = supabase.from("profiles").select("*");
      if (idOrEmail.includes("@")) {
        query = query.eq("email", idOrEmail);
      } else {
        query = query.eq("id", idOrEmail);
      }
      
      const { data, error } = await query.single();
      if (data) {
        setSuccessScan(data as Profile);
        setTimeout(() => {
          onScanSuccess(data as Profile);
          handleCloseReset();
        }, 2200);
      } else {
        setCameraError("Scanned QR is valid, but no matching CodeSapiens alumnus profile was found.");
        // Resume scan after 3s error visibility
        setTimeout(() => {
          setCameraError(null);
          setScanningActive(true);
        }, 3000);
      }
    } catch (err) {
      setCameraError("Scan lookup failed. Please try again.");
    }
  };

  const handleCloseReset = () => {
    stopCamera();
    setSuccessScan(null);
    setCameraError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F0D42]/65 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="sangam-card w-full max-w-lg rounded-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-2xl"
      >
        {/* Header */}
        <div className="p-5 border-b border-purple-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#E11D48] animate-pulse" />
            <h3 className="text-lg font-display font-black text-[#1F0D42]">QR Connect Scanner</h3>
          </div>
          <button
            onClick={handleCloseReset}
            className="p-1.5 rounded-full hover:bg-purple-100 text-[#5B4B7A] hover:text-[#1F0D42] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Target Square info */}
          <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-2xl">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#E11D48] font-bold">
              Scanning For Board Requirement:
            </p>
            <p className="text-sm font-display font-bold text-[#1F0D42] mt-1">&ldquo;{squareText}&rdquo;</p>
          </div>

          {/* Scanner view */}
          <div className="relative aspect-video w-full rounded-2xl bg-[#14072B] overflow-hidden border border-purple-200 flex flex-col items-center justify-center">
            {successScan ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 z-20 bg-sangam-gradient flex flex-col items-center justify-center p-4 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-white text-[#E11D48] flex items-center justify-center mb-4 shadow-xl">
                  <Check className="w-9 h-9 stroke-[3]" />
                </div>
                <h4 className="text-xl font-display font-black text-white">Connection Logged!</h4>
                <p className="text-sm text-amber-200 font-bold mt-1 font-mono uppercase tracking-wider">
                  Met: {successScan.first_name} {successScan.last_name}
                </p>
                <p className="text-xs text-white/90 mt-2 max-w-xs">
                  {successScan.current_role} at {successScan.company || "Chennai Sangamam"}
                </p>
              </motion.div>
            ) : null}

            <video
              ref={videoRef}
              className={`w-full h-full object-cover ${cameraError ? "hidden" : "block"}`}
            />

            <canvas ref={canvasRef} className="hidden" />

            {!cameraError && !successScan && (
              <div className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center justify-center">
                <div className="relative w-44 h-44 border border-amber-300/30">
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#FF6B1A] rounded-tl-md" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#E11D48] rounded-tr-md" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#7C3AED] rounded-bl-md" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#F59E0B] rounded-br-md" />

                  <div className="absolute left-0 w-full h-0.5 bg-[#FF6B1A] shadow-[0_0_10px_#FF6B1A] top-0 animate-[bounce_2s_infinite]" />
                </div>

                <span className="text-[10px] bg-[#1F0D42]/80 px-3 py-1 rounded-full border border-white/20 text-white font-mono tracking-widest mt-4 uppercase">
                  Align Attendee&apos;s QR Code
                </span>
              </div>
            )}

            {cameraError && !successScan && (
              <div className="p-6 text-center text-purple-200 flex flex-col items-center gap-3">
                <Camera className="w-10 h-10 text-amber-300 animate-pulse" />
                <p className="text-xs max-w-xs font-medium leading-relaxed">{cameraError}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer info text */}
        <div className="p-4 bg-purple-50/80 border-t border-purple-100 text-center">
          <p className="text-[10px] text-[#5B4B7A] font-mono uppercase tracking-widest font-bold">
            DevCarnival • Chennai Sangamam Network
          </p>
        </div>
      </motion.div>
    </div>
  );
}
