import { motion } from "framer-motion";
import type { MatchResult } from "@/lib/matching";
import ScoreBar from "./ScoreBar";
import { MapPin, Clock, AlertTriangle, Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

interface MatchCardProps {
  match: MatchResult;
  index: number;
  onConfirm: (match: MatchResult) => void;
  confirmed?: boolean;
}

const urgencyColors: Record<string, string> = {
  Critical: "badge-critical animate-pulse-critical",
  High: "badge-high",
  Medium: "badge-medium",
};

export default function MatchCard({ match, index, onConfirm, confirmed }: MatchCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15, duration: 0.5 }}
      className="glass-card rounded-xl p-5 space-y-4"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold">{match.recipientOrg.name}</h3>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span>{match.recipientOrg.location}</span>
            <span className="text-xs">({match.distance} km)</span>
          </div>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${urgencyColors[match.request.urgency]}`}>
          {match.request.urgency}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Needs {match.request.quantityNeeded} units</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span>Qty fit: {match.breakdown.quantityFit}%</span>
        </div>
      </div>

      <ScoreBar score={match.score} label="Match Confidence" />
      
      <div className="flex justify-end">
        <Popover>
          <PopoverTrigger asChild>
            <button className="text-xs text-primary flex items-center gap-1 hover:underline">
              <Info className="h-3 w-3" /> Why this match?
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-3 text-sm" side="top">
            <h4 className="font-semibold mb-2 text-xs uppercase text-muted-foreground tracking-wider">Score Breakdown</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span>Proximity (30%)</span>
                <span className="font-mono text-primary font-medium">{match.breakdown.proximity}/100</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Urgency (20%)</span>
                <span className="font-mono text-primary font-medium">{match.breakdown.urgency}/100</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Expiry (40%)</span>
                <span className="font-mono text-primary font-medium">{match.breakdown.expiry}/100</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Quantity Fit (10%)</span>
                <span className="font-mono text-primary font-medium">{match.breakdown.quantityFit}/100</span>
              </div>
              <div className="pt-2 mt-2 border-t flex justify-between items-center font-bold">
                <span>Total Score</span>
                <span className="text-primary">{match.score}%</span>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {confirmed ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex items-center justify-center gap-2 py-2 rounded-lg bg-success/10 text-success font-semibold"
        >
          <motion.span
            initial={{ rotate: -180, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            ✅
          </motion.span>
          Match Confirmed
        </motion.div>
      ) : (
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onConfirm(match)}
          className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm transition-colors"
        >
          Confirm Match
        </motion.button>
      )}
    </motion.div>
  );
}
