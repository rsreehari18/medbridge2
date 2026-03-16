import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";

export default function PendingVerification() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleReturn = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-card rounded-2xl p-8 text-center"
      >
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-8 h-8 text-primary" />
        </div>
        
        <h1 className="font-display text-2xl font-bold mb-4">Registration Pending</h1>
        
        <p className="text-muted-foreground mb-8">
          Thank you for signing up for MedBridge. Your registration is currently under review by our platform coordinators. 
          We are verifying your submitted details and certificate. Please check back later.
        </p>

        <Button onClick={handleReturn} className="w-full">
          Return to Home
        </Button>
      </motion.div>
    </div>
  );
}
