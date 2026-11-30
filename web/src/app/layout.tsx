import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Praia Certa | Qual praia combina com o seu dia?",
    template: "%s | Praia Certa",
  },
  description:
    "Compare vento, ondas e chuva para escolher onde relaxar, tomar banho, surfar ou ir com crianças na Grande Florianópolis.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#conteudo"
          className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-lg bg-brand px-4 py-3 font-semibold text-white focus:translate-y-0"
        >
          Ir para o conteúdo
        </a>
        <SiteHeader />
        {children}
        <footer className="mt-auto border-t border-border">
          <div className="content-container flex flex-col gap-2 py-6 text-xs leading-5 text-secondary-text sm:flex-row sm:items-center sm:justify-between">
            <p>Previsões são estimativas e não garantem segurança.</p>
            <p>Consulte avisos locais e a balneabilidade antes de entrar no mar.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
