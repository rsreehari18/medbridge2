import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth, type UserRole } from "@/lib/auth-context";
import { useOrgs } from "@/lib/org-context";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { fadeUp } from "@/lib/animations";
import { Building2, Stethoscope, Shield, UploadCloud } from "lucide-react";

const roles: { role: UserRole; label: string; icon: typeof Building2; desc: string }[] = [
  { role: "donor", label: "Donor", icon: Building2, desc: "Hospital or pharmacy" },
  { role: "recipient", label: "Recipient", icon: Stethoscope, desc: "Clinic or NGO" },
];

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [selectedRole, setSelectedRole] = useState<UserRole>(null);
  
  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Signup State
  const [orgName, setOrgName] = useState("");
  const [location, setLocation] = useState("");
  const [license, setLicense] = useState("");

  const { login } = useAuth();
  const { organizations, addOrganization } = useOrgs();
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole && isLogin) {
      // Allow coordinator login if selectedRole is null (coordinator has its own button below or we can just add it to roles)
      // Actually let's include coordinator in roles for login but not signup
      return;
    }

    if (isLogin) {
      if (selectedRole === "donor") {
        const org = organizations.find((o) => o.type === "donor" && o.verified);
        if (org) {
          login("donor", org.id, org.name, true);
          navigate("/dashboard/donor");
        }
      } else if (selectedRole === "recipient") {
        const org = organizations.find((o) => o.type === "recipient" && o.verified);
        if (org) {
          login("recipient", org.id, org.name, true);
          navigate("/dashboard/recipient");
        }
      } else if (selectedRole === "coordinator") {
        login("coordinator", "coord1", "MedBridge Admin", true);
        navigate("/dashboard/coordinator");
      }
    } else {
      // Signup Flow
      if (!selectedRole || selectedRole === "coordinator") return;
      const newOrgMenu = {
        id: `org-${Date.now()}`,
        name: orgName,
        type: selectedRole as "donor" | "recipient",
        licenseNumber: license,
        location: location,
        lat: 0,
        lng: 0,
        verified: false,
      };
      addOrganization(newOrgMenu);
      login(selectedRole, newOrgMenu.id, newOrgMenu.name, false);
      navigate("/pending-verification");
    }
  };

  const displayRoles = isLogin
    ? [...roles, { role: "coordinator" as UserRole, label: "Coordinator", icon: Shield, desc: "Admin" }]
    : roles;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 pt-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold">
            Med<span className="text-primary">Bridge</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            {isLogin ? "Sign in to your account" : "Register your organization"}
          </p>
        </div>

        <div className="glass-card rounded-xl p-6 shadow-lg">
          {/* Toggle */}
          <div className="flex bg-muted p-1 rounded-lg mb-6">
            <button
              className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${isLogin ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => { setIsLogin(true); setSelectedRole(null); }}
            >
              Sign In
            </button>
            <button
              className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${!isLogin ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => { setIsLogin(false); setSelectedRole(null); }}
            >
              Sign Up
            </button>
          </div>

          <p className="text-sm font-medium mb-3">Select your role</p>
          <div className={`grid gap-3 mb-6 ${isLogin ? "grid-cols-3" : "grid-cols-2"}`}>
            {displayRoles.map((r, i) => (
              <motion.button
                key={r.role}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={i}
                type="button"
                onClick={() => setSelectedRole(r.role)}
                className={`rounded-lg p-3 text-center border-2 transition-all duration-200 ${
                  selectedRole === r.role
                    ? "border-primary bg-primary/5 teal-border-glow"
                    : "border-border hover:border-primary/30"
                }`}
              >
                <r.icon className={`h-6 w-6 mx-auto mb-1 ${selectedRole === r.role ? "text-primary" : "text-muted-foreground"}`} />
                <span className="text-xs font-medium">{r.label}</span>
              </motion.button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {selectedRole && (
              <motion.form
                key={isLogin ? "login" : "signup"}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleLogin}
                className="space-y-4 overflow-hidden"
              >
                {isLogin ? (
                  <>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="demo@example.com"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="mt-1"
                      />
                    </div>
                    <p className="text-xs text-center text-muted-foreground">
                      Demo Mode — No password required. Logins will use default seeded data.
                    </p>
                  </>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="orgName">Organization Name</Label>
                      <Input
                        id="orgName"
                        required
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder="e.g. City Hospital"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Mumbai, Maharashtra"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="license">License/Registration Number</Label>
                      <Input
                        id="license"
                        required
                        value={license}
                        onChange={(e) => setLicense(e.target.value)}
                        placeholder="e.g. MH-PH-12345"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Verification Certificate (PDF/Image)</Label>
                      <div className="mt-1 border-2 border-dashed border-border rounded-lg p-4 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer">
                        <UploadCloud className="h-6 w-6 mb-2" />
                        <span className="text-xs font-medium">Click to upload mock file</span>
                      </div>
                    </div>
                  </>
                )}
                
                <Button type="submit" className="w-full" size="lg">
                  {isLogin ? "Sign In" : "Submit Registration"}
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
