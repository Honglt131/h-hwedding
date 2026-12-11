import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeScripts } from "@/components/layout/ThemeScripts";

export const metadata: Metadata = {
  title: "Hoàng & Hồng – Thiệp Cưới",
  authors: [{ name: "wpOceans" }],
  icons: { shortcut: { url: "/assets/images/favicon.png", type: "image/png" } },
};

// Theme stylesheets, in the theme's order. They stay under /assets so their relative url()s resolve.
const STYLESHEETS = [
  "css/themify-icons.css",
  "css/font-awesome.min.css",
  "css/flaticon.css",
  "css/bootstrap.min.css",
  "css/animate.css",
  "css/owl.carousel.css",
  "css/owl.theme.css",
  "css/slick.css",
  "css/slick-theme.css",
  "css/swiper.min.css",
  "css/nice-select.css",
  "css/owl.transitions.css",
  "css/magnific-popup.css",
  "css/jquery.fancybox.css",
  "css/odometer-theme-default.css",
  "css/jquery-ui.css",
  "sass/style.css",
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        {STYLESHEETS.map((href) => (
          <link key={href} href={`/assets/${href}`} rel="stylesheet" />
        ))}
      </head>
      <body>
        {children}
        <ThemeScripts />
      </body>
    </html>
  );
}
