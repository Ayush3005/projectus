/* eslint-disable react-hooks/purity */
"use client";

import { useMemo } from "react";
const WishForm = dynamic(() => import("@/components/WishForm"), {
  ssr: false,
});
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import dynamic from "next/dynamic";

export default function Home() {
  // ⭐ Generate randomized star data once (pure + stable)
  const stars = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        size: Math.random() * 3 + 1.5,
        top: Math.random() * 100,
        left: Math.random() * 100,
        duration: Math.random() * 6 + 4,
        delay: Math.random() * 3,
      })),
    []
  );

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden text-white">
      {/* 🌌 Deep Cosmic Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#060012] via-[#20004d] to-black" />

      {/* 💫 Dynamic Nebula Glows */}
      <motion.div
        className="absolute top-1/4 left-1/3 w-[480px] h-[480px] bg-pink-500/25 blur-[160px] rounded-full"
        animate={{ y: [0, 25, 0], opacity: [0.4, 0.75, 0.4] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-[620px] h-[620px] bg-purple-600/25 blur-[180px] rounded-full"
        animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-[60%] left-[15%] w-[380px] h-[380px] bg-indigo-700/25 blur-[130px] rounded-full"
        animate={{ y: [-15, 15, -15], opacity: [0.25, 0.5, 0.25] }}
        transition={{ repeat: Infinity, duration: 9, ease: "easeInOut" }}
      />

      {/* 🌟 Floating Starfield (pure + smooth) */}
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute bg-white/70 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)]"
          style={{
            width: `${star.size}px`,
            height: `${star.size}px`,
            top: `${star.top}%`,
            left: `${star.left}%`,
          }}
          animate={{
            y: [0, -10, 0],
            opacity: [0.4, 1, 0.4],
            scale: [1, 1.25, 1],
          }}
          transition={{
            repeat: Infinity,
            duration: star.duration,
            ease: "easeInOut",
            delay: star.delay,
          }}
        />
      ))}

      {/* 🌠 Content */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="z-10 flex flex-col items-center text-center px-4"
      >
        {/* Title + Animated Sparkles */}
        <h1 className="flex items-center gap-3 text-5xl md:text-6xl font-extrabold bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]">
          ProjectUs
          <motion.span
            animate={{ scale: [1, 1.25, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
          >
            <Sparkles className="w-10 h-10 text-pink-300 drop-shadow-[0_0_10px_rgba(255,192,203,0.7)]" />
          </motion.span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-lg md:text-xl text-white/80 max-w-lg leading-relaxed">
          Leave a heartfelt message and let it float among the stars ✨
        </p>

        {/* Wish Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
          className="mt-10 w-full flex justify-center"
        >
          <WishForm />
        </motion.div>
      </motion.div>
    </main>
  );
}
