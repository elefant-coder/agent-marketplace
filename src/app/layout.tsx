import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

// Font configuration - Inter for clean, minimal aesthetic
const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Metadata
export const metadata: Metadata = {
  title: {
    default: "Agent Marketplace - AIエージェントマーケットプレイス",
    template: "%s | Agent Marketplace",
  },
  description:
    "最高品質のAIエージェントを発見、購入、販売できるマーケットプレイス。生産性、マーケティング、開発、クリエイティブなど多彩なカテゴリのAIエージェントが揃っています。",
  keywords: [
    "AIエージェント",
    "マーケットプレイス",
    "AI",
    "自動化",
    "生産性向上",
    "チャットボット",
  ],
  authors: [{ name: "Agent Marketplace" }],
  creator: "Agent Marketplace",
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: "https://agent-marketplace.com",
    siteName: "Agent Marketplace",
    title: "Agent Marketplace - AIエージェントマーケットプレイス",
    description:
      "最高品質のAIエージェントを発見、購入、販売できるマーケットプレイス",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Agent Marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Agent Marketplace - AIエージェントマーケットプレイス",
    description:
      "最高品質のAIエージェントを発見、購入、販売できるマーケットプレイス",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#4f46e5",
          colorBackground: "#ffffff",
          colorText: "#171717",
          colorInputBackground: "#ffffff",
          colorInputText: "#171717",
          borderRadius: "0.5rem",
        },
        elements: {
          formButtonPrimary:
            "bg-primary hover:bg-primary/90 text-primary-foreground",
          card: "shadow-elevated",
          headerTitle: "text-foreground",
          headerSubtitle: "text-muted-foreground",
          socialButtonsBlockButton:
            "border-border hover:bg-secondary text-foreground",
          formFieldLabel: "text-foreground",
          formFieldInput: "border-input bg-background text-foreground",
          footerActionLink: "text-primary hover:text-primary/80",
        },
      }}
    >
      <html lang="ja" suppressHydrationWarning>
        <body className={`${inter.variable} font-sans antialiased`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div className="relative flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "hsl(var(--background))",
                  color: "hsl(var(--foreground))",
                  border: "1px solid hsl(var(--border))",
                },
                className: "shadow-elevated",
              }}
              closeButton
              richColors
            />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
