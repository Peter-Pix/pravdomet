import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, RefreshCw } from "lucide-react";
import { generateAudit, generateFollowUpAudit } from "@/lib/generateAudit";
import {
  dropAudit,
  followUpInput,
  loadHistory,
  loadOpenAudit,
  resolveAudit,
  saveNewAudit,
} from "@/lib/auditLoop";
import OpenCommandCard from "@/components/katedra/OpenCommandCard";
import AuditResult from "@/components/katedra/AuditResult";
import AuditHistory from "@/components/katedra/AuditHistory";

const NEW_TOPIC = {
  label: "Co tě brzdí?",
  sub: "Popiš, co chceš. Já řeknu, proč to neděláš. A zítra se zeptám, co jsi udělal.",
  placeholder: "chci začít podnikat / chci pustit toxickej vztah / chci konečně zhubnout...",
};

const FOLLOW_UP = {
  label: "Co dál?",
  sub: "Příkaz běží. Napiš, co se od minule změnilo — soud to zváží.",
  placeholder: "co se posunulo / co mě zase zdrželo / co jsem zjistil...",
};

export default function Home() {
  const [input, setInput] = useState("");
  const [audit, setAudit] = useState(null);
  const [openAudit, setOpenAudit] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("zamyšlím se nad tvou výmluvou...");
  const [isVoting, setIsVoting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const [open, items] = await Promise.all([loadOpenAudit(), loadHistory()]);
        if (!alive) return;
        setOpenAudit(open);
        setHistory(items);
      } catch {
        if (alive) setError("Historie se nenačetla.");
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const handleGenerate = async () => {
    if (!input.trim() || isLoading || isVoting) return;

    setIsLoading(true);
    setLoadingLabel("zamyšlím se nad tvou výmluvou...");
    setError(null);
    setAudit(null);

    try {
      if (openAudit) {
        await dropAudit(openAudit);
        setOpenAudit(null);
      }

      const result = await generateAudit(input.trim(), { runningCommand: openAudit?.prikaz });
      const saved = await saveNewAudit({ input: input.trim(), data: result });

      setAudit(saved);
      setOpenAudit(saved);
      setHistory((prev) => [saved, ...prev].slice(0, 5));
    } catch {
      setError("Soud se zasekl. Zkus to znovu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = async (outcome) => {
    if (!openAudit || isVoting || isLoading) return;

    const target = openAudit;
    setIsVoting(true);
    setIsLoading(true);
    setLoadingLabel("soudí, co jsi udělal...");
    setError(null);

    try {
      const resolved = await resolveAudit(target, outcome);
      setOpenAudit(null);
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
      setOpenAudit(saved);
      setHistory((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)].slice(0, 5));
    } catch {
      setError("Soud se zasekl. Zkus to znovu.");
    } finally {
      setIsVoting(false);
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (item) => {
    setAudit(item);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const showOpenCard = openAudit && openAudit.id !== audit?.id;
  const isDisplayedAuditOpen = Boolean(audit && openAudit && audit.id === openAudit.id);
  const prompt = openAudit ? FOLLOW_UP : NEW_TOPIC;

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
            denní loop
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto px-5 py-8 sm:py-10 w-full space-y-10">
        {showOpenCard && (
          <OpenCommandCard audit={openAudit} onVote={handleVote} busy={isVoting || isLoading} />
        )}

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <label className="font-serif text-3xl sm:text-4xl text-foreground leading-tight block mb-5">
            {prompt.label}
          </label>
          <p className="text-sm font-mono text-muted-foreground mb-4">{prompt.sub}</p>

          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={prompt.placeholder}
              rows={3}
              className="w-full bg-secondary border border-border rounded-lg p-4 pr-12 text-foreground placeholder:text-muted-foreground/50 font-mono text-sm resize-none focus:outline-none focus:border-primary/40 transition-colors"
            />
            <button
              onClick={handleGenerate}
              disabled={!input.trim() || isLoading}
              className="absolute bottom-3 right-3 w-9 h-9 rounded-md bg-primary hover:bg-primary/90 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-primary-foreground transition-colors"
              aria-label="Prokoukni mě"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!input.trim() || isLoading}
            className="mt-3 font-mono text-xs tracking-wider uppercase text-foreground hover:text-primary disabled:opacity-30 transition-colors"
          >
            Prokoukni mě
          </button>

          {error && (
            <p className="mt-3 text-[11px] font-mono text-primary">{error}</p>
          )}
        </motion.section>

        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-16 gap-3"
            >
              <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-xs font-mono text-muted-foreground">{loadingLabel}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {!isLoading && audit && (
            <motion.div
              key={audit.id || "result"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <AuditResult
                audit={audit}
                isOpen={isDisplayedAuditOpen}
                onVote={handleVote}
                busy={isVoting}
              />

              <button
                onClick={handleGenerate}
                disabled={!input.trim() || isLoading}
                className="flex items-center gap-2 font-mono text-xs tracking-wider uppercase text-muted-foreground hover:text-primary disabled:opacity-30 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Ještě jednou, jestli to vydržíš
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {history.length > 0 && (
          <div className={audit ? "pt-8 border-t border-border" : ""}>
            <AuditHistory history={history} onSelect={handleSelectHistory} />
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