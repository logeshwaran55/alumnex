import React from "react";

/**
 * Route transition: every page fades in smoothly when you navigate (see .fx-page-in in globals.css).
 * It is a CSS animation, so the page is fully visible in the server-rendered HTML and never depends on JavaScript or
 * hydration to appear (the previous Framer Motion wrapper rendered with opacity:0 until hydration finished).
 * Opacity only, so the fixed header / bottom navigation keep their positioning.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="fx-page-in">{children}</div>;
}
