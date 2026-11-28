import React from "react";

export default function OutcomeButtons({ onVote, busy }) {
  return (
    <div className="flex gap-3">
      <button
        onClick={() => onVote("done")}
        disabled={busy}
        className="flex-1 h-11 rounded-md border border-border font-mono text-xs tracking-wider uppercase text-muted-foreground hover:text-foreground hover:border-foreground/30 disabled:opacity-40 transition-all"
      >
        Splnil jsem
      </button>
      <button
        onClick={() => onVote("failed")}
        disabled={busy}
        className="flex-1 h-11 rounded-md border border-border font-mono text-xs tracking-wider uppercase text-muted-foreground hover:text-primary hover:border-primary/50 disabled:opacity-40 transition-all"
      >
        Selhal jsem
      </button>
    </div>
  );
}