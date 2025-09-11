import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
// import alchemy from "alchemy/cloudflare/tanstack-start";

export default defineConfig({
  plugins: [
    tsconfigPaths(),
    tailwindcss(),
    // tanstackStart({ customViteReactPlugin: true,
    //   target: "cloudflare-module"
    // }),
    tanstackStart({ customViteReactPlugin: true }),
    react(),
    // alchemy()
  ],
  build: {
    target: "esnext",
    rollupOptions: {
      external: ["node:async_hooks", "cloudflare:workers"],
    },
  },
});
