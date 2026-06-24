import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NutriOmni — seu app de dieta",
  description:
    "Calcule suas metas, registre refeições, controle a água e acompanhe o peso. Sua dieta organizada em um só lugar.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
