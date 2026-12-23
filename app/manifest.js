// Lets "Add to Home Screen" open the game full screen and in landscape.
export default function manifest() {
  return {
    name: "Stickio",
    short_name: "Stickio",
    description: "A stick man in an old-war world",
    start_url: "/",
    display: "fullscreen",
    orientation: "landscape",
    background_color: "#060a1f",
    theme_color: "#060a1f",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
