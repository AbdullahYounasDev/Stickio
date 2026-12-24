import "./globals.css";

export const metadata = {
  title: "Stickio",
  description: "A Spartan stick man at war",
  appleWebApp: { capable: true, title: "Stickio", statusBarStyle: "black-translucent" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false, // so that holding a button never zooms the game
  viewportFit: "cover",
  themeColor: "#060a1f",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
