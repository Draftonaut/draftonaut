import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // THIS IS THE FIX: It tells React to ignore the backend folder
      // so WhatsApp file changes do not trigger a page reload.
      ignored: ["**/backend/**"],
    },
  },
});
