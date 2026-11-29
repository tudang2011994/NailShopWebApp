import { Geist, Geist_Mono, Playfair_Display, Inter } from "next/font/google";
import "../styles/globals.css";
import ClientProvider from "./ClientProvider";
import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import ChatWidget from "@/components/ChatWidget";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Self-hosted by Next.js (faster than a Google Fonts <link>). Used by .font-playfair / .font-inter.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "600"],
});

const SITE_URL = "https://www.beeyounail.com";
const TITLE = "Best Nail Salon in La Mesa & El Cajon | Manicure, Pedicure, Eyelash Extensions";
const DESCRIPTION =
  "Looking for the best nail salon in La Mesa & El Cajon? We offer manicures, pedicures, full sets, " +
  "fills, eyelash extensions, and waxing. Book your appointment today!";
const SHARE_IMAGE = "/images/hero1.jpg"; // replace with a 1200x630 photo of your best work

// In the App Router, <Head> from next/head is ignored: SEO tags must go here.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  // Other pages set their own title, shown as e.g. "Menu & Services | Bee You Nail & Spa"
  title: { default: TITLE, template: "%s | Bee You Nail & Spa" },
  description: DESCRIPTION,
  keywords: [
    "nail salon La Mesa",
    "nail salon El Cajon",
    "manicure",
    "pedicure",
    "full set nails",
    "nail fill",
    "eyelash extensions",
    "waxing",
    "beauty salon",
    "best nails near me",
  ],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    siteName: "Bee You Nail & Spa",
    images: [SHARE_IMAGE],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Luxury Nail Salon in La Mesa & El Cajon",
    description:
      "Top nail services including manicures, pedicures, full set, fills, eyelash extensions, and waxing. Walk-ins welcome!",
    images: [SHARE_IMAGE],
  },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${inter.variable} antialiased`}
      >
        <ClientProvider>
          <div className="main-content">
            <div id="root">{children}</div>
          </div>
          <ChatWidget />
        </ClientProvider>

        <Script id="navbar-scroll-effect" strategy="afterInteractive">
          {`
            window.addEventListener("scroll", function() {
              var navbar = document.querySelector('.navbar');
              if (navbar) {
                if (window.scrollY > 50) {
                  navbar.classList.add('scrolled');
                } else {
                  navbar.classList.remove('scrolled');
                }
              }
            });
          `}
        </Script>

        {/* TikTok pixel (moved from page.js, where it sat inside <Head> and never ran) */}
        <Script id="tiktok-pixel" strategy="lazyOnload">
          {`
          !function (w, d, t) {
            w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
          var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
          ;n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};

            ttq.load('D05C1FJC77U7AMTK9460');
            ttq.page();
          }(window, document, 'ttq');
        `}
        </Script>
      </body>
      {/* Google Tag Manager. Google Ads (AW-16852708460), GA4 and other tags are added in
          tagmanager.google.com, not here - adding them here too would count every visit twice. */}
      <GoogleTagManager gtmId="GTM-W7C5DFHG" />
    </html>
  );
}
