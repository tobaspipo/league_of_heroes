import type { Metadata } from "next";
import "./globals.css";
import { HeroesProvider } from "./components/HeroesContext";

export const metadata: Metadata = {
  title: "League of Heroes - 35357",
  description: "Regista as tuas personagens favoritas",
};

type RootLayoutProps = {
  children: React.ReactNode;
  header: React.ReactNode;
  footer: React.ReactNode;
};

export default function RootLayout({ children, header, footer }: RootLayoutProps) {
  return (
    <html lang="pt">
      <body>
        <HeroesProvider>
          <div className="app">
            {header}
            {children}
            {footer}
          </div>
        </HeroesProvider>
      </body>
    </html>
  );
}
