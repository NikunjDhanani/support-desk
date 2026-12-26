import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const out = await build({ entryPoints: ['src/main.tsx'], bundle: true, minify: true, write: false, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' } })
const js = out.outputFiles[0].text.replaceAll('</script', '<\\/script')
mkdirSync('dist', { recursive: true })
writeFileSync('dist/index.html', `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Support Desk</title><meta name="claude:search" content="Support Desk is a ticket management app with sample data. You can search, filter, select and update tickets, undo changes and use keyboard shortcuts. It has a ticket list, a sidebar of views and a details panel."><style>${readFileSync('src/styles.css', 'utf8')}</style></head><body><div id="root"></div><script>${js}</script></body></html>`)
