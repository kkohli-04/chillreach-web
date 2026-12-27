import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "ChillReach: jobs open to freshers in India", template: "%s | ChillReach" },
  description: "Find jobs and internships that say freshers can apply, and write to startups that just raised money.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer className="footer wrap">
          <p>ChillReach never applies or sends mail for you. What you type stays in your browser.</p>
          <p>Built by <a href="https://www.linkedin.com/in/kartar-kohli-0243bb265/">Kartar Kohli</a></p>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
