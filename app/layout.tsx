import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_SCRIPT } from "@/lib/app-script";
import { appMetadata } from "@/lib/apps";
import { ThemeProvider } from "@/app/context/ThemeContext";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#FC6B31",
};

export const metadata: Metadata = {
  title: "Chopnchop - Scheduled Food Delivery",
  description: "Order your daily meals with guaranteed delivery slots. Zero waste, zero wait.",
  ...appMetadata("customer", "Chop'n Chop"),
};

// Inline script to prevent FOUC (Flash of Unstyled Content) on initial load
const themeInitScript = `
  (function() {
    try {
      var savedTheme = localStorage.getItem('chopnchop-theme');
      var isDark = savedTheme === 'dark';
      if (isDark) {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: APP_SCRIPT }} />
        <script
          id="theme-init"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300 selection:bg-primary selection:text-primary-foreground" suppressHydrationWarning>
        <ThemeProvider>
          <main className="flex-1 flex flex-col">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}