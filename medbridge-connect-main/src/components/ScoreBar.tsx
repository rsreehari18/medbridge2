import { motion } from "framer-motion";

interface ScoreBarProps {
  score: number;
  label?: string;
}

export default function ScoreBar({ score, label }: ScoreBarProps) {
  const color =
    score >= 80 ? "bg-success" : score >= 60 ? "bg-urgency-high" : "bg-urgency-critical";

  return (
    <div className="w-full">
      {label && <p className="text-xs text-muted-foreground mb-1">{label}</p>}
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        />
      </div>
      <p className="text-xs font-semibold mt-1">{score}%</p>
    </div>
  );
}
