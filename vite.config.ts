import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: "/",
  resolve: {
    alias: {
      // jsPDF dynamically imports html2canvas, canvg, and dompurify only for
      // doc.html()/doc.svg(), which this app never calls. Stubbing them in
      // production builds eliminates ~372 kB of dead optional chunks.
      ...(command === "build"
        ? {
            html2canvas: path.resolve(__dirname, "./src/utils/emptyOptionalDep.ts"),
            canvg: path.resolve(__dirname, "./src/utils/emptyOptionalDep.ts"),
            dompurify: path.resolve(__dirname, "./src/utils/emptyOptionalDep.ts"),
          }
        : {}),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return "react-vendor";
          }
        },
      },
    },
  },
}));
