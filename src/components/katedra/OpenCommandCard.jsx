import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { formatDue, formatRemaining, isOverdue } from "@/lib/auditLoop";
import OutcomeButtons from "./OutcomeButtons";

export default function OpenCommandCard({ audit, onVote, busy }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const overdue = isOverdue(audit.prikaz_due, now);
  const due = formatDue(audit.prikaz_due);

  return (
    <motion.section
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-lg border p-5 ${
        overdue ? "border-primary/40 bg-primary/[0.04]" : "border-border bg-card"
      }`}
    >
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <span
          className={`text-[10px] font-mono font-semibold tracking-[0.25em] uppercase ${
            overdue ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {overdue ? "Soud se vrací" : "Příkaz běží"}
        </span>
        <span className="text-[10px] font-mono tracking-wider uppercase text-muted-foreground/60">
          {audit.verdict_label}
        </span>
      </div>

      <p className="font-serif text-xl leading-snug text-foreground">{audit.prikaz}</p>

      <p className="text-[11px] font-mono text-muted-foreground mt-2">
        {due ? `uzávěrka ${due} · ` : ""}
        {formatRemaining(audit.prikaz_due, now)}
      </p>

      <div className="mt-4">
        <OutcomeButtons onVote={onVote} busy={busy} />
      </div>
    </motion.section>
  );
}