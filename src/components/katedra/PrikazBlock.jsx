import React from "react";
import { motion } from "framer-motion";
import { formatDue } from "@/lib/auditLoop";

export default function PrikazBlock({ text, due }) {
  const dueLabel = formatDue(due);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7, duration: 0.4 }}
      className="border-l-2 border-primary pl-5 py-1"
    >
      <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary block mb-2">
        Příkaz
      </span>
      <p className="font-serif text-xl leading-snug text-foreground">{text}</p>
      <p className="text-[10px] font-mono text-muted-foreground/60 mt-3">
        {dueLabel ? `uzávěrka ${dueLabel} · bez vyjednávání` : "návrh · můžeš pokračovat, nebo skončit"}
      </p>
    </motion.div>
  );
}