import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "share-url",
      transformIndexHtml(html) {
        const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
        return domain
          ? html.replace(
              'content="/share.jpg"',
              'content="https://' + domain + '/share.jpg"',
            )
          : html;
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "three-core", test: /three\.core\.js/ },
            {
              name: "motion",
              test: /node_modules\/(gsap|lenis|framer-motion|motion-dom|motion-utils)\//,
            },
            {
              name: "react",
              test: /node_modules\/(react|react-dom|scheduler)\//,
            },
          ],
        },
      },
    },
  },
});
