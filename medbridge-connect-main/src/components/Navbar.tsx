import { useAuth } from "@/lib/auth-context";
import { useNavigate, Link, NavLink } from "react-router-dom";
import { Button } from "./ui/button";
import { LogOut, Home, Package, Leaf } from "lucide-react";

export default function Navbar() {
  const { isLoggedIn, role, orgName, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="border-b bg-card/80 backdrop-blur-lg sticky top-0 z-50">
      <div className="container flex items-center justify-between h-14">
        <div className="flex items-center gap-6">
          <Link to="/" className="font-display text-xl font-bold">
            Med<span className="text-primary">Bridge</span>
          </Link>

          {/* Permanent nav tabs */}
          <div className="flex items-center gap-1">
            <NavLink
              to="/browse"
              className={({ isActive }) =>
                `text-sm px-3 py-1.5 rounded-md font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`
              }
            >
              Browse
            </NavLink>
            <NavLink
              to="/impact"
              className={({ isActive }) =>
                `flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`
              }
            >
              <Leaf className="h-3.5 w-3.5" />
              Global Impact
            </NavLink>
            <NavLink
              to="/track"
              className={({ isActive }) =>
                `flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`
              }
            >
              <Package className="h-3.5 w-3.5" />
              Track Order
            </NavLink>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {orgName} <span className="badge-success text-[10px] px-1.5 py-0.5 rounded-full ml-1">{role}</span>
              </span>
              <Button variant="ghost" size="sm" onClick={() => { navigate(`/dashboard/${role}`); }}>
                <Home className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { logout(); navigate("/"); }}>
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => navigate("/login")}>
              Sign In
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
