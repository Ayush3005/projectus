"use client";
import PageTransition from "@/components/PageTransition";
import { motion } from "framer-motion";
import Link from "next/link";

export default function LettersPage() {
  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden p-4 bg-[#f8f0d9]">
        {/* ✨ Background parchment texture (soft, faded layer) */}
        <div className="absolute inset-0 bg-[url('/images/old-paper.avif')] bg-cover bg-center opacity-30 pointer-events-none mix-blend-overlay"></div>

        {/* 🕯️ Vignette gradient edges */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30 pointer-events-none"></div>

        {/* 💌 The Letter Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          whileHover={{ rotateX: 2, rotateY: -1, scale: 1.02 }}
          className="relative z-10 bg-[#f8edd8] border-[2px] border-[#c4a36e] rounded-xl max-w-xl w-full 
                   p-8 sm:p-12 font-serif text-[#3a2b14] shadow-[0_0_40px_rgba(90,60,30,0.25)]
                   bg-[url('/images/old-paper.avif')] bg-cover bg-center bg-blend-multiply backdrop-blur-[1px]"
        >
          {/* Inner vignette glow for warmth */}
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-black/10 via-transparent to-black/10 pointer-events-none"></div>

          {/* 💖 Header */}
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl sm:text-4xl font-bold text-center text-[#8b5e3b] mb-6 font-signature"
          >
            My Letter to You, Anjali 💌
          </motion.h1>

          {/* 🕊️ Letter Body */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 2 }}
            className="leading-relaxed text-justify text-lg sm:text-xl tracking-wide relative z-10"
          >
            <p className="mb-4 indent-8">
              It’s been a long, beautiful journey — from the first day of
              engineering, when everything felt uncertain, to this quiet sense
              of comfort we now share. We’ve grown, stumbled, laughed, fought,
              and always found our way back to each other. What we have was
              never rushed; it bloomed slowly, gently, like something that
              always knew where it belonged.
            </p>

            <p className="mb-4 indent-8">
              Through the years, we’ve seen each other change — our dreams, our
              fears, the way we look at the world. Yet somehow, through all of
              it, we remained each other’s calm. We were the first ones in our
              group to find something this deep, and even now, it feels like
              that same story continues — just written from different cities.
              Distance tested us, but it could never take away what’s real.
            </p>

            <p className="mb-4 indent-8">
              Every memory — the shared lectures, random conversations, long
              walks, and even the silences — became pieces of something I’ll
              always hold close. We didn’t just love; we learned how to stay,
              how to listen, and how to grow together even when life asked us to
              stand apart.
            </p>

            <p className="indent-8">
              So here’s this letter — not to look back, but to celebrate where
              we are. We’ve built something steady, something rare, something
              that feels like home no matter the distance. And even after
              everything — it still feels like the beginning of something
              beautiful.
            </p>
          </motion.div>

          {/* 🖋️ Signature */}
          <div className="mt-8 text-right font-signature text-2xl italic text-[#8b5e3b] relative z-10">
            — Yours,
            <br />
            Ayush ✍️
          </div>

          {/* ❤️ Wax Seal */}
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 1.4, duration: 0.6, type: "spring" }}
            className="absolute -bottom-5 right-10 w-16 h-16 bg-red-700 rounded-full border-[3px] border-red-900 
                     shadow-[0_0_20px_rgba(120,0,0,0.4)] flex items-center justify-center"
          >
            <span className="text-white font-bold text-lg">A💖</span>
          </motion.div>
        </motion.div>

        {/* 🕯️ Soft candle flicker glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(255,220,150,0.1),transparent_70%)] animate-flicker pointer-events-none"></div>

        {/* 🔙 Back Button */}
        <Link
          href="/for-her"
          className="z-10 mt-10 text-[#8b5e3b] hover:text-[#5a3b1f] transition font-semibold underline"
        >
          ← Back to Starfield
        </Link>
      </div>
    </PageTransition>
  );
}
