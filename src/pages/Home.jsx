import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateAudit, generateFollowUpAudit } from "@/lib/generateAudit";
import {
  dropAudit,
  followUpInput,
  loadActiveAudit,
  loadHistory,
  resolveAudit,
  saveNewAudit,
} from "@/lib/auditLoop";
import AuditResult from "@/components/katedra/AuditResult";
import AuditHistory from "@/components/katedra/AuditHistory";
import PromptBox from "@/components/katedra/PromptBox";

export default function Home() {
  const [audit, setAudit] = useState(null);
  const [activeAudit, setActiveAudit] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const [active, items] = await Promise.all([loadActiveAudit(), loadHistory()]);
        if (!alive) return;
        setActiveAudit(active);
        setAudit(active);
        setHistory(items);
      } catch {
        if (alive) setError("Historie se nenačetla.");
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const runVerdict = async (text, runningCommand) => {
    if (isLoading) return false;

    setIsLoading(true);
    setError(null);

    try {
      if (activeAudit) {
        await dropAudit(activeAudit);
        setActiveAudit(null);
      }

      const result = await generateAudit(text, { runningCommand });
      const saved = await saveNewAudit({ input: text, data: result });

      setAudit(saved);
      setActiveAudit(saved);
      setHistory((prev) => [saved, ...prev].slice(0, 5));
      return true;
    } catch {
      setError("Soud se zasekl. Zkus to znovu.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = async (outcome) => {
    if (!activeAudit || isVoting || isLoading) return;

    const target = activeAudit;
    setIsVoting(true);
    setIsLoading(true);
    setError(null);

    try {
      const resolved = await resolveAudit(target, outcome);
      setActiveAudit(null);
      setHistory((prev) => prev.map((item) => (item.id === target.id ? resolved : item)));

      const verdict = await generateFollowUpAudit({
        previousPrikaz: target.prikaz,
        previousOutcome: outcome,
        originalInput: target.input,
      });

      const saved = await saveNewAudit({
        input: followUpInput(target, outcome),
        data: verdict,
        parent: { ...target, outcome },
      });

      setAudit(saved);
      setHistory((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)].slice(0, 5));
    } catch {
      setError("Soud se zasekl. Zkus to znovu.");
    } finally {
      setIsVoting(false);
      setIsLoading(false);
    }
  };

  const isActive = Boolean(audit && activeAudit && audit.id === activeAudit.id);
  const isFollowUp = Boolean(audit?.parent_audit_id);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border">
        <div className="max-w-2xl mx-auto px-5 py-5 flex items-baseline justify-between">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-base font-mono font-bold text-foreground tracking-tight">
              Katedra<span className="text-primary">.</span>
            </h1>
            <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
              Sokrates, co tě nakope do zadku.
            </p>
          </motion.div>
          <span className="hidden sm:block text-[10px] font-mono text-muted-foreground/40 tracking-wider uppercase">
            soud se vrací
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto px-5 py-8 sm:py-10 w-full space-y-10">
        {error && <p className="text-[11px] font-mono text-primary">{error}</p>}

        {!audit && (
          <PromptBox
            label="Co tě brzdí?"
            sub="Popiš, co chceš. Já řeknu, proč to neděláš."
            placeholder="chci začít podnikat / chci pustit toxickej vztah / chci konečně zhubnout..."
            onSubmit={(text) => runVerdict(text)}
            busy={isLoading}
          />
        )}

        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-16 gap-3"
            >
              <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-xs font-mono text-muted-foreground">zamyšlím se...</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {!isLoading && audit && (
            <motion.div
              key={audit.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-9"
            >
              <AuditResult audit={audit} active={isActive} onVote={handleVote} busy={isVoting} />

              {isFollowUp ? (
                <PromptBox
                  label="Co dál?"
                  sub="Napiš, co uděláš dál. Soud to zváží."
                  placeholder="co udělám dál / co se posunulo / co mě zase zdrželo..."
                  onSubmit={(text) => runVerdict(text, audit.prikaz)}
                  busy={isLoading}
                  cta="Pošli soudu"
                />
              ) : (
                <button
                  onClick={() => setAudit(null)}
                  className="font-mono text-xs tracking-wider uppercase text-muted-foreground hover:text-primary transition-colors"
                >
                  nové téma
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {history.length > 0 && (
          <div className={audit ? "pt-8 border-t border-border" : ""}>
            <AuditHistory history={history} onSelect={setAudit} />
          </div>
        )}
      </main>

      <footer className="border-t border-border">
        <div className="max-w-2xl mx-auto px-5 py-4">
          <p className="text-[10px] font-mono text-muted-foreground/40 text-center">
            žádné rady. jen otázky, co bolí. a příkaz, co se vrací.
          </p>
        </div>
      </footer>
    </div>
  );
}