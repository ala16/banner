import "./globals.css";
import Script from "next/script";
import { montserrat } from "./fonts";
import { RedeSites } from "./RedeSites";

export const metadata = {
  title: "SENAR Banners",
  description: "Gerador de banners de cursos do Sindicato Rural",
};

export const viewport = { themeColor: "#0b4d33" };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={montserrat.className}>
        {children}
        {/* Carrossel de ofertas da Shopee (achadinhos.tv.br/vitrine-shopee.js) */}
        <div id="vitrine-shopee" />
        <Script src="https://www.achadinhos.tv.br/vitrine-shopee.js" data-site="banner" strategy="afterInteractive" />
        <RedeSites />
      </body>
    </html>
  );
}
