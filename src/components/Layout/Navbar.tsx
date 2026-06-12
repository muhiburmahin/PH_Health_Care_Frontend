"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  HeartPulse,
  LogIn,
  LogOut,
  Menu,
  UserPlus,
  X,
  LayoutDashboard,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  getDashboardHome,
  PUBLIC_NAV,
  PUBLIC_ROUTES,
  type LayoutUser,
} from "@/constants/routes";
import { cn } from "@/lib/utils";

import { useAuth } from "@/hooks/useAuth";

interface NavbarProps {
  user?: LayoutUser | null;
}

export function Navbar({ user: userProp = null }: NavbarProps) {
  const { logout } = useAuth();
  const user = userProp;
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = user ? getDashboardHome(user.role) : null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href={PUBLIC_ROUTES.home} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gradient text-white">
            <HeartPulse className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-brand-700">PH Health Care</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-muted-foreground hover:bg-brand-50 hover:text-brand-700"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <span className="mr-2 hidden text-sm text-muted-foreground lg:inline">
                Hi, {user.name.split(" ")[0]}
              </span>
              {dashboardHref && (
                <Button asChild size="sm">
                  <Link href={dashboardHref}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => logout()}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href={PUBLIC_ROUTES.login}>
                  <LogIn className="h-4 w-4" />
                  Login
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href={PUBLIC_ROUTES.register}>
                  <UserPlus className="h-4 w-4" />
                  Register
                </Link>
              </Button>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {mobileOpen && (
        <div className="border-t border-brand-100 bg-white md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-brand-50 text-brand-700"
                    : "text-muted-foreground hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-brand-100 pt-4">
              {user && dashboardHref ? (
                <Button asChild>
                  <Link href={dashboardHref} onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline">
                    <Link
                      href={PUBLIC_ROUTES.login}
                      onClick={() => setMobileOpen(false)}
                    >
                      Login
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link
                      href={PUBLIC_ROUTES.register}
                      onClick={() => setMobileOpen(false)}
                    >
                      Register
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
