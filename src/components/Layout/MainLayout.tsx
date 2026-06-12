"use client";

import { Footer } from "@/components/Layout/Footer";
import { Navbar } from "@/components/Layout/Navbar";
import { useAuth } from "@/hooks/useAuth";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { layoutUser } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={layoutUser} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
