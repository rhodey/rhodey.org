import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'

const VIRTUAL_ID = 'virtual:blog-list'
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_ID

function parseMarkdownHeaders(mdDir) {
  if (!fs.existsSync(mdDir)) return {}

  const entries = []
  for (const fname of fs.readdirSync(mdDir)) {
    if (!fname.endsWith('.md')) continue
    const fullPath = path.join(mdDir, fname)
    const raw = fs.readFileSync(fullPath, 'utf8')
    const lines = raw.split(/\r?\n/)
    if (lines.length < 7 || lines[0].trim() !== '!!!') {
      console.warn(`[blog-list] Skipping incomplete header in assets/md/${fname}`)
      continue
    }
    const [slug, date, title, summary, banner] = lines.slice(1, 6)
    if (!slug || !title) {
      console.warn(`[blog-list] Skipping entry missing slug/title in assets/md/${fname}`)
      continue
    }
    entries.push({
      fname: `/assets/md/${fname}`,
      path: slug,
      date,
      title,
      summary,
      banner
    })
  }

  entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  const index = {}
  for (const entry of entries) {
    index[entry.path] = entry
  }
  return index
}

function blogPlugin() {
  const rootDir = process.cwd()
  const mdDir = path.join(rootDir, 'assets', 'md')
  const styleFile = path.join(rootDir, 'assets', 'style.css')
  const assetsDir = path.join(rootDir, 'assets')
  const distAssetsDir = path.join(rootDir, 'dist', 'assets')
  let isBuild = false
  const preservedLinks = []

  return {
    name: 'rhodey-blog',

    configResolved(config) {
      isBuild = config.command === 'build'
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        const list = parseMarkdownHeaders(mdDir)
        return `export default ${JSON.stringify(list, null, 2)}\n`
      }
    },

    // Keep /assets/* <link> tags (CSS + favicons) verbatim so Vite does not bundle or hash them,
    // and bootstrap-3.3.6.css glyphicons url()s stay untouched.
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!isBuild) return html
        preservedLinks.length = 0
        return html.replace(
          /^[ \t]*<link\b[^>]*\bhref="\/assets\/[^"]+"[^>]*>[ \t]*\r?\n?/gm,
          (match) => {
            preservedLinks.push(match)
            return preservedLinks.length === 1 ? '<!-- __RHODEY_ASSETS_LINKS__ -->\n' : ''
          }
        )
      }
    },

    configureServer(server) {
      server.watcher.add([mdDir, styleFile])

      const reloadOnAssetChange = (file) => {
        const resolved = path.resolve(file)
        if (!resolved.startsWith(mdDir + path.sep) && resolved !== styleFile) return
        if (resolved.startsWith(mdDir + path.sep)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID)
          if (mod) server.moduleGraph.invalidateModule(mod)
        }
        server.ws.send({ type: 'full-reload' })
      }

      server.watcher.on('add', reloadOnAssetChange)
      server.watcher.on('change', reloadOnAssetChange)
      server.watcher.on('unlink', reloadOnAssetChange)
    },

    handleHotUpdate({ server }) {
      server.ws.send({ type: 'full-reload' })
      return []
    },

    closeBundle() {
      if (!isBuild) return
      const indexHtmlPath = path.join(rootDir, 'dist', 'index.html')
      if (fs.existsSync(indexHtmlPath) && preservedLinks.length > 0) {
        const html = fs.readFileSync(indexHtmlPath, 'utf8')
        fs.writeFileSync(
          indexHtmlPath,
          html.replace('<!-- __RHODEY_ASSETS_LINKS__ -->\n', preservedLinks.join(''))
        )
      }
      // Copy repo assets non-destructively so unrelated files in dist/assets/ are preserved.
      fs.cpSync(assetsDir, distAssetsDir, { recursive: true, force: true })
    }
  }
}

export default defineConfig({
  plugins: [blogPlugin()],
  publicDir: false,
  server: {
    port: 8080
  },
  resolve: {
    alias: {
      assert: 'nanoassert',
      events: path.resolve('node_modules/events/events.js')
    }
  },
  define: {
    global: 'globalThis'
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    assetsDir: 'build',
    rollupOptions: {
      output: {
        entryFileNames: 'bundle.js',
        chunkFileNames: 'build/[name].js',
        assetFileNames: 'build/[name][extname]'
      }
    }
  }
})
