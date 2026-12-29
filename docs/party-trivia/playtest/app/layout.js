export const metadata = {
  title: "Mestre Bitaites",
  description: "Trivia de família. A TV mostra um código, o telemóvel entra.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-PT">
      <body style={{ margin: 0, background: "#12141c", color: "#f3efe6" }}>{children}</body>
    </html>
  );
}
