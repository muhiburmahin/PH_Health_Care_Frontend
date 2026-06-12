"use client";

import { Provider } from "react-redux";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { AuthInitializer } from "@/components/Layout/AuthInitializer";
import { store } from "@/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <AuthInitializer>{children}</AuthInitializer>
        <Toaster richColors closeButton />
      </ThemeProvider>
    </Provider>
  );
}
