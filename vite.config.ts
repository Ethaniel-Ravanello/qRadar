import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Jira issue fields the exports carry but the UI never reads (~1.1 MB of the
// sprint data). Keep this list in sync with the optional fields of JiraIssue.
const UNUSED_ISSUE_FIELDS = ['sprints', 'created', 'updated', 'resolution', 'isSubtask']
const JIRA_EXPORT = /[\\/]scripts[\\/]atlassian[\\/]output[\\/](sprint|jira)_[^\\/]+\.json$/

/** Drop unused fields from the Jira exports before Vite turns them into modules. */
const slimJiraExports = (): Plugin => ({
  name: 'slim-jira-exports',
  enforce: 'pre',
  transform(code, id) {
    if (!JIRA_EXPORT.test(id.split('?')[0])) return null
    const strip = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(strip)
      if (!value || typeof value !== 'object') return value
      const out: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(value)) {
        if (!UNUSED_ISSUE_FIELDS.includes(k)) out[k] = strip(v)
      }
      return out
    }
    const data = JSON.parse(code) as Record<string, unknown>
    delete data.jql // debug-only JQL kept in user exports
    return { code: JSON.stringify(strip(data)), map: null }
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    slimJiraExports(),
    react(),
    tailwindcss(),
  ],
  build: {
    // Split heavy, rarely-changing vendor code into its own long-term-cacheable
    // chunks (Rolldown advancedChunks) so the three.js engine isn't re-downloaded
    // on every app change and the browser can fetch chunks in parallel.
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /[\\/]node_modules[\\/]three[\\/]/ },
            { name: 'r3f', test: /[\\/]node_modules[\\/]@react-three[\\/]/ },
            { name: 'react', test: /[\\/]node_modules[\\/]react(-dom)?[\\/]/ },
          ],
        },
      },
    },
    // three.js legitimately pushes the vendor chunk past 500 kB; raise the
    // warning threshold so the signal isn't lost in noise.
    chunkSizeWarningLimit: 900,
  },
})
