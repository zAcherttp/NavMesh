import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { envStyle } from "env.style/vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [
		tanstackRouter(),
		react(),
		envStyle({
			color: {
				development: "#3b82f6",
				preview: "#f59e0b",
				staging: "#6b7280",
			},
		}),
		babel({ presets: [reactCompilerPreset()] }),
	],
});
