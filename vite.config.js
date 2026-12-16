import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // './' para a app funcionar dentro de uma pasta (ex.: mpvs02.github.io/Popcorn/)
  base: "./",
  plugins: [react(), tailwindcss()],
  build: { outDir: "docs" },
});
