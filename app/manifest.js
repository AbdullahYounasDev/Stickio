// What makes it installable: it then opens like any game, full screen and in landscape.
export default function manifest() {
  const icon = (size, purpose) => ({ src: `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  return {
    id: "/",
    name: "Stickio · Sparta",
    short_name: "Stickio",
    description: "A Spartan stick man at war",
    categories: ["games"],
    start_url: "/",
    display: "fullscreen",
    orientation: "landscape",
    background_color: "#060a1f",
    theme_color: "#060a1f",
    icons: [icon(192, "any"), icon(512, "any"), icon(512, "maskable")],
  };
}
