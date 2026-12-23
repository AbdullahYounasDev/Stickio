import "./globals.css";

export const metadata = {
  title: "Stickio",
  description: "A stick man",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
