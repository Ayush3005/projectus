/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

interface Wish {
  id: string;
  sender_name: string;
  message: string;
  image_url?: string | null;
  x: number;
  y: number;
  twinkleSpeed?: number;
  size?: number;
  driftX?: number;
  driftY?: number;
  created_at?: string;
}

interface Star {
  id: string;
  x: number;
  y: number;
  twinkleSpeed: number;
  size: number;
  driftX: number;
  driftY: number;
}

export default function StarfieldScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  const [wishes, setWishes] = useState<Wish[]>([]);
  const [backgroundStars, setBackgroundStars] = useState<Star[]>([]);
  const [portalStar, setPortalStar] = useState<{ x: number; y: number } | null>(
    null
  );
  const [selected, setSelected] = useState<Wish | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [reveal, setReveal] = useState(true);
  const [swirlProgress, setSwirlProgress] = useState(0);

  // 🌸 New compliment UI state
  const [compliment, setCompliment] = useState<string | null>(null);
  const [loadingCompliment, setLoadingCompliment] = useState(false);
  const [showCompliment, setShowCompliment] = useState(false);

  // ✅ Detect mobile
  useEffect(() => {
    const updateMobile = () => setIsMobile(window.innerWidth < 768);
    updateMobile();
    window.addEventListener("resize", updateMobile);
    return () => window.removeEventListener("resize", updateMobile);
  }, []);

  // ✅ Load wishes + realtime updates
  useEffect(() => {
    async function loadInitial() {
      const res = await fetch("/api/wishes");
      const data = await res.json();
      const placed: Wish[] = data.wishes.map((w: any) => ({
        ...w,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight * 0.75,
        twinkleSpeed: 0.6 + Math.random() * 1.2,
        size: 2 + Math.random() * 1.5,
        driftX: (Math.random() - 0.5) * 0.03,
        driftY: (Math.random() - 0.5) * 0.03,
        created_at: w.created_at || new Date().toISOString(),
      }));
      setWishes(placed);
    }

    loadInitial();

    const sub = supabase
      .channel("public:wishes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "wishes" },
        (payload) => {
          const w = payload.new as Wish;
          setWishes((prev) => [
            ...prev,
            {
              ...w,
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight * 0.75,
              twinkleSpeed: 0.6 + Math.random() * 1.2,
              size: 2 + Math.random() * 1.5,
              driftX: (Math.random() - 0.5) * 0.03,
              driftY: (Math.random() - 0.5) * 0.03,
              created_at: new Date().toISOString(),
            },
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(sub);
    };
  }, []);

  
  // ✅ Generate background stars
  const generateStars = useCallback(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const count = width < 768 ? 40 : 100;
    const stars: Star[] = Array.from({ length: count }).map((_, i) => ({
      id: `bg-${i}`,
      x: Math.random() * width,
      y: Math.random() * height,
      twinkleSpeed: 0.3 + Math.random() * 1.0,
      size: width < 768 ? 0.8 + Math.random() * 1 : 1.2 + Math.random() * 1.8,
      driftX: (Math.random() - 0.5) * 0.05,
      driftY: (Math.random() - 0.5) * 0.05,
    }));
    setBackgroundStars(stars);

    // 🌠 Place a single "portal star" randomly
    setPortalStar({
      x: Math.random() * width * 0.9,
      y: Math.random() * height * 0.8,
    });
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => generateStars());
    window.addEventListener("resize", generateStars);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", generateStars);
    };
  }, [generateStars]);

  // 🌌 Swirl animation intro
  useEffect(() => {
    let start: number | null = null;
    const duration = 2000;
    const animateSwirl = (timestamp: number) => {
      if (start === null) start = timestamp;
      const elapsed = timestamp - start;
      const p = Math.min(1, elapsed / duration);
      setSwirlProgress(p);
      if (p < 1) requestAnimationFrame(animateSwirl);
    };
    requestAnimationFrame(animateSwirl);
  }, []);

  // 🌌 Draw background, stars & wishes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    let time = 0;

    const drawBg = () => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#01010f");
      grad.addColorStop(1, "#09052a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    };

    const drawMoon = () => {
      const x = w * 0.8;
      const y = h * 0.2;
      const r = isMobile ? 35 : 55;
      const g = ctx.createRadialGradient(x, y, 10, x, y, r);
      g.addColorStop(0, "#fff");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const swirlOffset = (angle: number, distance: number) => {
      const swirlStrength = 50 * (1 - swirlProgress);
      const swirlAngle = angle + (1 - swirlProgress) * Math.PI * 2;
      const r = distance + swirlStrength * (1 - swirlProgress);
      return {
        x: Math.cos(swirlAngle) * r,
        y: Math.sin(swirlAngle) * r,
      };
    };

    const drawBackgroundStars = () => {
      time += 0.03;
      backgroundStars.forEach((s) => {
        s.x += s.driftX;
        s.y += s.driftY;
        if (s.x < 0) s.x = w;
        if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h;
        if (s.y > h) s.y = 0;

        const centerX = w / 2;
        const centerY = h / 2;
        const dx = s.x - centerX;
        const dy = s.y - centerY;
        const angle = Math.atan2(dy, dx);
        const dist = Math.sqrt(dx * dx + dy * dy);
        const swirl = swirlOffset(angle, dist);
        const sx = centerX + swirl.x;
        const sy = centerY + swirl.y;

        const tw = 0.5 + 0.5 * Math.sin(time * s.twinkleSpeed);
        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.size * 2);
        grad.addColorStop(0, `rgba(255,255,255,${0.8 * tw})`);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // 🌟 Draw special portal star
      if (portalStar) {
        const twinkle = 0.6 + 0.4 * Math.sin(time * 2);
        const size = isMobile ? 10 : 14;
        const glow = ctx.createRadialGradient(
          portalStar.x,
          portalStar.y,
          0,
          portalStar.x,
          portalStar.y,
          size * 4
        );
        glow.addColorStop(0, `rgba(255, 180, 240, ${0.8 * twinkle})`);
        glow.addColorStop(1, "rgba(255, 180, 240, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(portalStar.x, portalStar.y, size * 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(portalStar.x, portalStar.y);
        ctx.rotate(time * 0.3);
        ctx.beginPath();
        const spikes = 6;
        const step = Math.PI / spikes;
        ctx.moveTo(0, -size);
        for (let i = 0; i < spikes * 2; i++) {
          const radius = i % 2 === 0 ? size : size / 2;
          const x = Math.cos(i * step) * radius;
          const y = Math.sin(i * step) * radius;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(255, 200, 255, ${0.9 * twinkle})`;
        ctx.shadowColor = "rgba(255, 150, 255, 0.7)";
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.restore();
      }
    };

    const drawWishStars = () => {
      wishes.forEach((wish) => {
        wish.x += wish.driftX || 0;
        wish.y += wish.driftY || 0;
        if (wish.x < 0) wish.x = w;
        if (wish.x > w) wish.x = 0;
        if (wish.y < 0) wish.y = h;
        if (wish.y > h) wish.y = 0;

        const age =
          (Date.now() - new Date(wish.created_at || "").getTime()) / 1000;
        const growth = Math.min(1, age / 2);
        const twinkle = 0.6 + 0.4 * Math.sin(time * (wish.twinkleSpeed || 1));
        const size = (wish.size || 2) * (isMobile ? 1.5 : 2) * growth;

        const glow = ctx.createRadialGradient(
          wish.x,
          wish.y,
          0,
          wish.x,
          wish.y,
          size * 3.5
        );
        glow.addColorStop(0, `rgba(255, 160, 240, ${0.6 * twinkle})`);
        glow.addColorStop(1, "rgba(255, 160, 240, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(wish.x, wish.y, size * 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(wish.x, wish.y);
        ctx.rotate(time * 0.2);
        ctx.beginPath();
        const spikes = 5;
        const step = Math.PI / spikes;
        let cx, cy;
        ctx.moveTo(0, -size);
        for (let i = 0; i < spikes; i++) {
          cx = Math.cos(step * i * 2) * size;
          cy = Math.sin(step * i * 2) * size;
          ctx.lineTo(cx, cy);
          cx = Math.cos(step * (i * 2 + 1)) * (size * 0.5);
          cy = Math.sin(step * (i * 2 + 1)) * (size * 0.5);
          ctx.lineTo(cx, cy);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(255, ${150 + Math.sin(time * 2) * 50}, 255, ${
          0.9 * twinkle
        })`;
        ctx.shadowColor = "rgba(255, 200, 255, 0.5)";
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      });
    };

    const animate = () => {
      drawBg();
      drawMoon();
      drawBackgroundStars();
      drawWishStars();
      requestAnimationFrame(animate);
    };
    animate();
  }, [wishes, backgroundStars, isMobile, swirlProgress, portalStar]);

  // 🌟 Click handling
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check for portal star first
    if (
      portalStar &&
      Math.abs(x - portalStar.x) < 30 &&
      Math.abs(y - portalStar.y) < 30
    ) {
      router.push("/for-her/letter");
      return;
    }

    // Otherwise, find a nearby wish
    const nearest = wishes.find(
      (w) => Math.abs(w.x - x) < 15 && Math.abs(w.y - y) < 15
    );
    if (nearest) setSelected(nearest);
  };

  // 🌸 Compliment button logic
  const fetchCompliment = async () => {
    setLoadingCompliment(true);
    setCompliment(null);
    const res = await fetch("/api/compliment", { method: "POST" });
    const data = await res.json();
    setCompliment(data.compliment);
    setLoadingCompliment(false);
    setShowCompliment(true);
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 touch-none"
        onClick={handleClick}
      />

      {/* 🌙 Intro Overlay — Responsive Version */}
      {/* 🌙 Intro Overlay — Fixed Single Line */}
      <AnimatePresence>
        {reveal && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 3, duration: 2 }}
            onAnimationComplete={() => setReveal(false)}
            className="
        absolute inset-0 z-20 flex flex-col items-center justify-center
        text-white bg-gradient-to-b from-black via-[#0a0015]/90 to-[#1a0030]/80
        px-4 py-10 text-center
      "
          >
            <motion.h1
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1 }}
              className="
          font-extrabold text-pink-400 drop-shadow-[0_0_12px_rgba(255,192,203,0.5)]
          whitespace-nowrap leading-tight
        "
              style={{
                fontSize: "clamp(1.2rem, 5vw, 2.5rem)", // responsive scaling
              }}
            >
              ✨ Wishing You a Very Happy Birthday ✨
            </motion.h1>

            <p
              className="
          mt-4 text-sm sm:text-base text-white/80 leading-relaxed
          drop-shadow-[0_0_6px_rgba(255,255,255,0.3)]
        "
            >
              Tap a star to see a wish 🌠
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 Selected Wish Popup */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ duration: 0.3 }}
            className="absolute z-10 left-1/2 -translate-x-1/2 bottom-24 w-[90%] max-w-xs 
                      bg-white/10 text-white backdrop-blur-xl p-4 rounded-xl border border-white/20 text-center"
          >
            <p className="font-semibold text-base sm:text-lg">
              {selected.sender_name}
            </p>
            <p className="text-sm mt-2 text-white/80">{selected.message}</p>
            {selected.image_url && (
              <div className="mt-3 relative w-32 h-32 sm:w-40 sm:h-40 mx-auto">
                <Image
                  src={selected.image_url}
                  alt="wish"
                  fill
                  className="rounded-lg object-cover"
                  sizes="(max-width: 768px) 128px, 160px"
                />
              </div>
            )}
            <button
              onClick={() => setSelected(null)}
              className="mt-3 text-xs sm:text-sm text-pink-300 hover:text-pink-400 underline"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌸 Compliment Floating Button */}
      <motion.button
        onClick={fetchCompliment}
        whileTap={{ scale: 0.9 }}
        animate={{
          scale: [1, 1.05, 1],
          y: [0, -3, 0],
          opacity: [0.9, 1, 0.9],
        }}
        transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
        className="
          absolute bottom-6 right-6 z-30 
          px-5 py-3 rounded-full
          text-white text-sm sm:text-base font-medium
          backdrop-blur-xl 
          bg-pink-500/20 border border-pink-400/40
          shadow-[0_0_15px_rgba(255,192,203,0.3)]
          hover:bg-pink-500/30 hover:shadow-[0_0_25px_rgba(255,192,203,0.5)]
          transition-all duration-300
          flex items-center gap-2
        "
      >
        <span className="text-lg">💖</span>
        {loadingCompliment ? "Thinking..." : "Get Compliment"}
      </motion.button>

      {/* 💬 Compliment Popup */}
      <AnimatePresence>
        {showCompliment && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
            className="
              absolute bottom-24 right-6 z-30
              bg-gradient-to-br from-pink-500/20 to-purple-600/20
              border border-white/20
              backdrop-blur-2xl
              p-4 rounded-2xl
              max-w-xs sm:max-w-sm
              text-white shadow-[0_0_25px_rgba(255,192,203,0.2)]
            "
          >
            {compliment ? (
              <motion.p
                key={compliment}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="italic text-sm sm:text-base leading-relaxed text-center"
              >
                {compliment}
              </motion.p>
            ) : (
              <p className="text-white/60 text-sm text-center">Thinking...</p>
            )}
            <button
              onClick={() => setShowCompliment(false)}
              className="block mt-3 text-xs text-pink-300 hover:text-pink-400 underline mx-auto"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
