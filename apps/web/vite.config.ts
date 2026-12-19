import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import viteTsConfigPaths from "vite-tsconfig-paths";
import { fileURLToPath, URL } from "url";
import { nitro } from "nitro/vite";

export default defineConfig(({ mode }) => {
    const isTest = mode === "test" || process.env.VITEST === "true";

    return {
        resolve: {
            alias: {
                "@": fileURLToPath(new URL("./src", import.meta.url)),
            },
        },
        plugins: isTest
            ? [
                  viteTsConfigPaths({
                      projects: ["./tsconfig.json"],
                  }),
                  viteReact(),
              ]
            : [
                  devtools(),
                  nitro({ preset: "bun" }),
                  viteTsConfigPaths({
                      projects: ["./tsconfig.json"],
                  }),
                  tanstackStart(),
                  viteReact(),
              ],
    };
});
