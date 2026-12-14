import type { MetadataRoute } from "next";
import { withBasePath } from "@/lib/basePath";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PPGIT Alumnex — Alumni Platform",
    short_name: "PPGIT Alumnex",
    description: "Official Alumni Portal of PPG Institute of Technology",
    start_url: withBasePath("/"),
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#892C30",
    icons: [
      {
        src: withBasePath("/icon.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: withBasePath("/apple-icon.png"),
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
