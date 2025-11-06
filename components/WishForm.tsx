/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

// ✅ Motion-enhanced button for animation
const MotionButton = motion(Button);

export default function WishForm() {
  const { register, handleSubmit, reset, watch } = useForm();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const nameValue = watch("name");
  const messageValue = watch("message");

  async function onSubmit(data: any) {
    setLoading(true);
    const form = new FormData();
    form.append("name", data.name || "");
    form.append("message", data.message);
    if (data.image?.[0]) form.append("image", data.image[0]);

    const res = await fetch("/api/wishes", { method: "POST", body: form });
    const json = await res.json();
    setLoading(false);

    if (res.ok) {
      setSuccess(true);
      reset();
      setTimeout(() => setSuccess(false), 2500);
    } else {
      alert(json.error || "Something went wrong.");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative w-full flex justify-center"
    >
      {/* 🌌 Background glow */}
      <div className="absolute -inset-4 rounded-2xl bg-[radial-gradient(circle_at_top_left,_rgba(255,0,150,0.15),transparent_50%),_radial-gradient(circle_at_bottom_right,_rgba(80,0,255,0.15),transparent_50%)] blur-2xl animate-pulse" />

      {/* 🌠 Main form container */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="relative w-full max-w-md rounded-2xl p-[2px] bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 animate-[borderGlow_6s_linear_infinite]"
      >
        <div className="relative rounded-2xl bg-gradient-to-b from-[#2b0052]/90 to-[#110025]/90 backdrop-blur-xl border border-white/20 p-6 text-white shadow-[0_0_25px_rgba(255,255,255,0.1)]">
            {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-6"
          >
            {/* Name Field */}
            <div className="relative">
              <Input
                {...register("name")}
                id="name"
                placeholder=" "
                className="peer w-full bg-transparent border border-white/30 rounded-lg px-4 pt-6 pb-3 h-14 text-base text-white placeholder-transparent focus:border-pink-500 focus:ring-2 focus:ring-pink-400/40 outline-none transition-all"
              />
              <label
                htmlFor="name"
                className={`absolute left-4 text-sm transition-all duration-300 ${
                  nameValue
                    ? "top-1 text-pink-400 text-sm"
                    : "top-4 text-white/60 text-base"
                } peer-focus:top-1 peer-focus:text-pink-400`}
              >
                Your name
              </label>
            </div>

            {/* Message Field */}
            <div className="relative">
              <Textarea
                {...register("message", { required: true })}
                id="message"
                placeholder=" "
                className="peer w-full bg-transparent border border-white/30 rounded-lg px-4 pt-6 pb-3 text-base text-white placeholder-transparent focus:border-pink-500 focus:ring-2 focus:ring-pink-400/40 outline-none transition-all resize-none h-36"
              />
              <label
                htmlFor="message"
                className={`absolute left-4 text-sm transition-all duration-300 ${
                  messageValue
                    ? "top-1 text-pink-400 text-sm"
                    : "top-4 text-white/60 text-base"
                } peer-focus:top-1 peer-focus:text-pink-400`}
              >
                Write your birthday wish...
              </label>
            </div>

            {/* File Upload */}
            <div className="flex flex-col gap-2">
              
              <Input
                id="image"
                type="file"
                accept="image/*"
                {...register("image")}
                className="block w-full cursor-pointer text-base text-white/80 border border-white/20 rounded-lg bg-white/10 px-4 py-3 h-14 hover:border-pink-400 transition-all file:text-white/80"
              />
            </div>

            {/* Submit Button */}
            <MotionButton
              whileTap={{ scale: 0.97 }}
              disabled={loading}
              type="submit"
              className="relative mt-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 hover:from-pink-400 hover:to-purple-500 text-white font-semibold py-3 text-lg rounded-lg transition-all shadow-[0_0_20px_rgba(255,100,200,0.3)] hover:shadow-[0_0_25px_rgba(255,100,200,0.6)]"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2 inline-block h-5 w-5" />
                  Sending...
                </>
              ) : (
                "Send Wish 💌"
              )}
            </MotionButton>

            {/* Success Message */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center justify-center gap-2 text-green-400 text-base font-medium mt-3"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Wish sent successfully!</span>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </motion.div>

      {/* 🌈 Animated Gradient Border Keyframes */}
      <style jsx global>{`
        @keyframes borderGlow {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
      `}</style>
    </motion.div>
  );
}
