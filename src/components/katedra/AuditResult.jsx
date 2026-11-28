import React from "react";
import { motion } from "framer-motion";
import VerdictStamp from "./VerdictStamp";
import FackaBlock from "./FackaBlock";
import AnalyzaBlock from "./AnalyzaBlock";
import PrikazBlock from "./PrikazBlock";
import OutcomeButtons from "./OutcomeButtons";
import Countdown from "./Countdown";
import { formatDue } from "@/lib/auditLoop";

const OUTCOME_LABEL = {
  done: "splněno",
  failed: "selhal jsi",
  dropped: "opuštěno",
};

export default function AuditResult({ audit, active, onVote, busy }) {
  const resolved = !active && OUTCOME_LABEL[audit.outcome];

  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-9">
      {audit.previous_outcome && (
        <div className="border-l-2 border-border pl-4">
          <span className="text-[10px] font-mono font-semibold tracking-[0.2em] uppercase text-muted-foreground block mb-1">
            {audit.previous_outcome === "done" ? "Předchozí příkaz splněn" : "Předchozí příkaz nesplněn"}
          </span>
          <p className="font-serif text-sm italic text-muted-foreground leading-snug">
            „{audit.previous_prikaz}“
          </p>
        </div>
      )}

      <VerdictStamp label={audit.verdict_label} />

      <FackaBlock text={audit.facka} />

      <AnalyzaBlock text={audit.analyza} />

      <PrikazBlock text={audit.prikaz} due={audit.prikaz_due} />

      {active && (
        <div className="space-y-4">
          <Countdown due={audit.prikaz_due} />
          <OutcomeButtons onVote={onVote} busy={busy} />
          <p className="text-[10px] font-mono text-muted-foreground/50">
            můžeš hlásit dřív. soud to pozná.
          </p>
        </div>
      )}

      {resolved && (
        <p className="text-[10px] font-mono tracking-wider uppercase text-muted-foreground">
          {OUTCOME_LABEL[audit.outcome]}
          {audit.outcome_at ? ` · ${formatDue(audit.outcome_at)}` : ""}
        </p>
      )}
    </motion.section>
  );
}