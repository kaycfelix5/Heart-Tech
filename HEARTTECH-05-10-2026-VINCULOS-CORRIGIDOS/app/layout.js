import "./globals.css";
import "leaflet/dist/leaflet.css";

export const metadata = {
  title: "Heart Tech | Inclusão, Acessibilidade e Cuidado Integral",
  description:
    "Heart Tech - Plataforma de tecnologia assistiva, acessibilidade e acompanhamento para pessoas com necessidades especiais, familiares e cuidadores.",
  keywords: [
    "Heart Tech",
    "necessidades especiais",
    "tecnologia assistiva",
    "acessibilidade",
    "inclusão",
    "rotina guiada",
    "acompanhante",
    "portador",
    "cerca virtual",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>{children}</body>
    </html>
  );
}
