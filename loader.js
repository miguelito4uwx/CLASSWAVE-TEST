// ClassWave dev/runtime module loader
// -------------------------------------------------------------------------
// There is NO build step in this project anymore. This tiny script is what
// lets you open the project with the VS Code "Live Server" extension (or
// any other static file server) and have the .jsx source under /src run
// directly in the browser, with normal ES `import`/`export` syntax and JSX.
//
// How it works:
//  1. It fetches a .jsx/.js file as plain text.
//  2. It runs Babel (loaded from a CDN in index.html) on that text, to turn
//     JSX into plain JS. Everything else (import/export, classes, etc.) is
//     left alone because modern browsers understand it natively.
//  3. Any *relative* import ('./Foo', '../hooks/useAuth') is resolved the
//     same way, recursively, and turned into a Blob URL so the browser's
//     native ES module loader can import it directly.
//  4. "Bare" imports (import x from 'react') are left untouched — those are
//     resolved by the <script type="importmap"> in index.html, pointing at
//     a CDN build of each package.
//
// You do not need to run anything. Just save a file and refresh the page.
// -------------------------------------------------------------------------

const EXT_RE = /\.(jsx|js|mjs)$/
const resolveCache = new Map() // "baseUrl|specifier" -> resolved absolute URL
const moduleCache = new Map() // resolved absolute URL -> Promise<blobUrl>

function isRelative(specifier) {
  return specifier.startsWith('.') || specifier.startsWith('/')
}

function candidateUrls(baseUrl, specifier) {
  const url = new URL(specifier, baseUrl)
  if (EXT_RE.test(url.pathname)) return [url.href]
  const trimmed = url.href.replace(/\/$/, '')
  return [`${trimmed}.jsx`, `${trimmed}.js`, trimmed, `${trimmed}/index.jsx`, `${trimmed}/index.js`]
}

async function fetchFirstOk(urls) {
  let lastError = null
  for (const candidate of urls) {
    try {
      const res = await fetch(candidate)
      if (res.ok) return { url: candidate, text: await res.text() }
    } catch (err) {
      lastError = err
    }
  }
  throw lastError || new Error(`Could not find any of:\n  ${urls.join('\n  ')}`)
}

function escapeForRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function resolveModule(baseUrl, specifier) {
  const key = `${baseUrl}|${specifier}`
  if (resolveCache.has(key)) return resolveCache.get(key)
  const promise = (async () => {
    const { url, text } = await fetchFirstOk(candidateUrls(baseUrl, specifier))
    return { url, text }
  })()
  resolveCache.set(key, promise)
  return promise
}

async function loadModule(specifier, baseUrl) {
  const { url, text } = await resolveModule(baseUrl, specifier)
  if (moduleCache.has(url)) return moduleCache.get(url)
  const promise = compileModule(url, text)
  moduleCache.set(url, promise)
  return promise
}

async function compileModule(url, source) {
  let code
  try {
    code = window.Babel.transform(source, {
      filename: url,
      presets: [[window.Babel.availablePresets.react, { runtime: 'automatic', development: false }]],
      sourceType: 'module'
    }).code
  } catch (err) {
    throw new Error(`Failed to compile ${url}:\n${err.message}`)
  }

  // Find every string literal that follows `from`/`import(` and treat local
  // (relative or absolute-path) ones as things we need to load ourselves.
  const specifierRe = /\b(?:from\s*|import\s*\(\s*)['"]([^'"]+)['"]/g
  const specifiers = new Set()
  let match
  while ((match = specifierRe.exec(code))) {
    if (isRelative(match[1])) specifiers.add(match[1])
  }

  for (const specifier of specifiers) {
    const blobUrl = await loadModule(specifier, url)
    const re = new RegExp(`(['"])${escapeForRegExp(specifier)}\\1`, 'g')
    code = code.replace(re, `$1${blobUrl}$1`)
  }

  const blob = new Blob([code], { type: 'text/javascript' })
  return URL.createObjectURL(blob)
}

function renderFatalError(err) {
  console.error(err)
  const root = document.getElementById('root')
  if (!root) return
  const message = (err && err.message) || String(err)
  const is404 = /Could not find any of/.test(message)
  const checklist = is404
    ? `
      <ol style="margin:0 0 14px;padding-left:20px;color:#3f3560;">
        <li>Open the failing URL directly in a new tab. A GitHub 404 page means the file
          genuinely isn't in the deployed repo at that path.</li>
        <li>On GitHub.com, browse your repo and confirm <code>src/main.jsx</code> (and the rest
          of <code>src/</code>) actually exist there — not just on your computer. If they're
          missing, the folder wasn't committed/pushed.</li>
        <li>Check <strong>Settings → Pages</strong> in your repo: confirm the branch/folder
          selected there is the one you actually push to.</li>
        <li>Check filename casing. GitHub is case-sensitive; your computer usually isn't. A file
          saved as <code>Main.jsx</code> won't be found by an import of
          <code>main.jsx</code>.</li>
        <li>Wait ~1 minute after pushing — Pages deploys are not instant — then hard-refresh
          (Ctrl/Cmd+Shift+R).</li>
      </ol>`
    : ''
  root.innerHTML = `
    <div style="max-width:600px;margin:64px auto;padding:28px 30px;border:1px solid rgba(124,58,237,0.35);
      border-radius:14px;font-family:system-ui,sans-serif;line-height:1.55;">
      <h2 style="margin:0 0 10px;">ClassWave couldn't start</h2>
      <p style="margin:0 0 14px;color:#6b5f8c;">
        This is a dev-time loading error, not a bug in the app itself — most likely a file
        couldn't be found or didn't compile.
      </p>
      ${checklist}
      <pre style="white-space:pre-wrap;background:rgba(124,58,237,0.08);padding:14px 16px;
        border-radius:10px;font-size:0.82rem;overflow:auto;">${message}</pre>
    </div>`
}

export async function bootstrap(entry) {
  try {
    const baseUrl = new URL('./', document.baseURI || location.href).href
    const blobUrl = await loadModule(entry, baseUrl)
    await import(/* @vite-ignore */ blobUrl)
  } catch (err) {
    renderFatalError(err)
  }
}
