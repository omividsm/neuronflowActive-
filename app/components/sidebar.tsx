"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "../utils/supabase/client";
import {
  Zap,
  Search,
  LayoutDashboard,
  List,
  LayoutGrid,
  Users,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  MicIcon
} from "lucide-react";
import { useState } from "react";

type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const GitHubIcon = ({ size = 16, color = "currentColor" }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0 }}
  >
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.741 0 .267.18.579.688.481C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
  </svg>
);

const navItems = [
  { label: "Dashboard",     href: "/dashboard",     icon: LayoutDashboard },
  { label: "Task List",     href: "/tasks/list",    icon: List },
  { label: "Task Board",    href: "/tasks/board",   icon: LayoutGrid },
  { label: "Collaborate",   href: "/collaborate",   icon: Users },
  { label: "Voice Panel",   href: "/voicePanel",    icon: MicIcon },
  { label: "GitHub",        href: "/github",        icon: GitHubIcon },
  { label: "Notifications", href: "/notifications", icon: Bell, badge: 3 },
];

type Profile = {
  username: string;
  avatar: string;
  name: string;
  plan?: string;
};

export default function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [collapsed, setCollapsed] = useState(false);

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    // ✅ Wrapper div — toggle button lives here, outside the aside
    <div style={{ position: "relative", display: "flex", height: "100vh", flexShrink: 0 }}>
      <aside
        style={{
          width: collapsed ? "60px" : "220px",
          minWidth: collapsed ? "60px" : "220px",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          borderRight: "1px solid #e5e7eb",
          fontFamily: "'Inter', system-ui, sans-serif",
          transition: "width 0.25s ease, min-width 0.25s ease",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "space-between",
            padding: "18px 16px 16px",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "26px",
                height: "26px",
                background: "#111827",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Zap size={13} color="#ffffff" strokeWidth={2.5} />
            </div>
            {!collapsed && (
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#111827",
                  letterSpacing: "-0.01em",
                  whiteSpace: "nowrap",
                }}
              >
                NeuronFlow
              </span>
            )}
          </div>

          {/* Search — only when expanded */}
          {!collapsed && (
            <button
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "4px",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                color: "#9ca3af",
              }}
              aria-label="Search"
            >
              <Search size={15} />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav
          style={{
            flex: 1,
            padding: "10px 8px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          {navItems.map(({ label, href, icon: Icon, badge }) => {
            const active = pathname === href || pathname.startsWith(href + "/");

            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: collapsed ? "center" : "flex-start",
                  gap: "10px",
                  padding: collapsed ? "9px" : "8px 10px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontSize: "13.5px",
                  fontWeight: active ? "500" : "400",
                  color: active ? "#2563eb" : "#374151",
                  background: active ? "#eff6ff" : "transparent",
                  transition: "background 0.15s, color 0.15s",
                  whiteSpace: "nowrap",
                  position: "relative",
                }}
                onMouseEnter={(e) => {
                  if (!active)
                    (e.currentTarget as HTMLElement).style.background = "#f9fafb";
                }}
                onMouseLeave={(e) => {
                  if (!active)
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                }}
              >
                <Icon
                  size={16}
                  strokeWidth={active ? 2 : 1.75}
                  color={active ? "#2563eb" : "#6b7280"}
                />
                {!collapsed && <span style={{ flex: 1 }}>{label}</span>}
                {!collapsed && badge ? (
                  <span
                    style={{
                      background: "#2563eb",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: "600",
                      padding: "1px 7px",
                      borderRadius: "20px",
                      lineHeight: "18px",
                    }}
                  >
                    {badge}
                  </span>
                ) : null}
                {/* Badge dot when collapsed */}
                {collapsed && badge ? (
                  <span
                    style={{
                      position: "absolute",
                      top: "6px",
                      right: "6px",
                      width: "7px",
                      height: "7px",
                      background: "#2563eb",
                      borderRadius: "50%",
                    }}
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div
          style={{
            borderTop: "1px solid #f0f0f0",
            padding: "10px 8px 14px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          <Link
            href="/settings"
            title={collapsed ? "Settings" : undefined}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "flex-start",
              gap: "10px",
              padding: collapsed ? "9px" : "8px 10px",
              borderRadius: "8px",
              textDecoration: "none",
              fontSize: "13.5px",
              color: "#374151",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.background = "#f9fafb")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.background = "transparent")
            }
          >
            <Settings size={16} strokeWidth={1.75} color="#6b7280" />
            {!collapsed && "Settings"}
          </Link>

          {/* User profile */}
          <button
            onClick={signOut}
            title={
              collapsed
                ? `${profile.name || profile.username} — click to sign out`
                : "Click to sign out"
            }
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "flex-start",
              gap: "10px",
              padding: collapsed ? "6px" : "8px 10px",
              borderRadius: "8px",
              background: "none",
              border: "none",
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
              marginTop: "4px",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.background = "#f9fafb")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.background = "transparent")
            }
          >
            <img
              src={profile.avatar}
              alt={profile.username}
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                border: "1.5px solid #e5e7eb",
                objectFit: "cover",
                flexShrink: 0,
              }}
            />
            {!collapsed && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  flex: 1,
                }}
              >
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: "500",
                    color: "#111827",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {profile.name || profile.username}
                </span>
                <span style={{ fontSize: "11.5px", color: "#9ca3af" }}>
                  {profile.plan ?? "Free plan"}
                </span>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* ✅ Toggle button — outside the aside, tracks its edge */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        style={{
          position: "absolute",
          bottom: "80px",
          left: collapsed ? "48px" : "208px",
          width: "24px",
          height: "24px",
          borderRadius: "50%",
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          zIndex: 10,
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          color: "#6b7280",
          transition: "left 0.25s ease, background 0.15s",
        }}
        onMouseEnter={(e) =>
          ((e.currentTarget as HTMLElement).style.background = "#f3f4f6")
        }
        onMouseLeave={(e) =>
          ((e.currentTarget as HTMLElement).style.background = "#ffffff")
        }
      >
        {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
      </button>
    </div>
  );
}