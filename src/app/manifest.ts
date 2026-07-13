import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ProKadro Futbol Kadro Planlayıcı",
    short_name: "ProKadro",
    description: "Kendi markanız altında futbol kadro planlaması ve transfer yönetimi.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#10b981",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
