import React from "react";
import { motion } from "framer-motion";

export default function VerdictStamp({ label }) {
  return (
    <motion.div
      initial={{ rotate: -18, scale: 0.4, opacity: 0 }}
      animate={{ rotate: -7, scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
      className="inline-block"
    >
      <div className="relative border-[3px] border-primary px-7 py-3.5 rounded-[3px] select-none">
        {/* ink smudge double-strike */}
        <div className="absolute inset-0 border-[3px] border-primary rounded-[3px] translate-x-[2px] translate-y-[2px] opacity-30" />
        <span className="relative font-mono font-bold text-3xl sm:text-4xl tracking-[0.15em] uppercase text-primary">
          {label}
        </span>
      </div>
    </motion.div>
  );
}