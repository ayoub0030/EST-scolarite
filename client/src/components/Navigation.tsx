import { Link, useLocation } from "wouter";
import { GraduationCap, Users, UserX, FileText, Download } from "lucide-react";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", label: "Étudiants", icon: Users },
    { path: "/retraits", label: "Retraits", icon: UserX },
    { path: "/attestations", label: "Attestations", icon: FileText },
    { path: "/export", label: "Export", icon: Download },
  ];

  return (
    <nav className="bg-card border-b border-card-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-primary" data-testid="icon-logo" />
            <span className="text-xl font-bold text-foreground">Gestion de Scolarité - EST</span>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`
                    flex items-center gap-2 px-4 h-16 font-medium text-sm
                    transition-colors relative hover-elevate
                    ${isActive 
                      ? "text-primary" 
                      : "text-muted-foreground"
                    }
                  `}
                  data-testid={`link-nav-${item.label.toLowerCase()}`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
