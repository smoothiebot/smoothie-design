import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

export function address(input) {
  if (!/^https?:/i.test(input)) return pathToFileURL(resolve(input)).href
  const url = new URL(input)
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw Error('Use a local file or loopback server')
  return url.href
}

async function start(options) {
  try { return await chromium.launch(options) }
  catch (error) {
    if(!/browser.*closed|process.*exit|browser crash/i.test(error.message))throw error
    // One new process after a startup exit. Never retry a page, action or assertion.
    await new Promise(resolve=>setTimeout(resolve,350))
    return chromium.launch(options)
  }
}

export async function withBrowser(run) {
  let browser
  try {
    browser = await start()
  } catch (cause) {
    try {
      browser = await start({channel: 'chrome'})
    } catch (fallback) {
      // Describe both attempts without putting a local executable path in the message.
      const reason=e=>/executable (doesn't exist|is missing)|distribution .* not found/i.test(e.message)?'missing executable':
        /timed? ?out|timeout/i.test(e.message)?'timed out':
        /closed|exited|crash/i.test(e.message)?'browser closed during startup':'launch failed'
      const attempts=[reason(cause),reason(fallback)]
      const tip=attempts.every(a=>a==='missing executable')?
        'Install Chrome or run npx playwright install chromium in the skill directory.':
        'Check browser availability, resource limits and other concurrent runs.'
      throw Error('Chromium '+attempts[0]+'. Chrome '+attempts[1]+'. '+tip)
    }
  }
  try { return await run(browser) } finally { await browser.close() }
}

export async function session(browser, input, viewport, options = {}) {
  const errors = []
  const context = await browser.newContext({viewport, serviceWorkers: 'block', ...options})
  const page = await context.newPage()
  page.setDefaultTimeout(7000)
  const safePath = url => url.split(/[?#]/)[0].slice(0,180)
  if (process.env.ALLOW_REMOTE_ASSETS !== '1') {
    const local = url => ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)
    await context.route(/^https?:/i, r => local(r.request().url()) ? r.continue() : r.abort())
    await context.routeWebSocket(/^wss?:/i, ws => {
      if (local(ws.url())) ws.connectToServer()
      else { errors.push('Blocked external socket'); ws.close() }
    })
  }
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0,300)) })
  page.on('requestfailed', r => errors.push('Failed ' + safePath(r.url())))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + safePath(r.url())) })
  async function open() {
    await page.goto(address(input), {waitUntil: 'load', timeout: 30000})
    await settle(page)
  }
  return {context, page, errors, open}
}

export async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
  })
}

// Advisory signature matcher. Check pixels, original media and project-specific credits by eye.
export const marks = /(?:^|\n)\s*(?:generated|powered|made|created|designed|built) (?:by|with) [^\n]{1,70}(?:$|\n)|(?:generated|designed|created|made|powered|built|rendered)\s+(?:by|with|using)\s+(?:an?\s+)?(?:ai\b|chatgpt|openai|codex\b|claude\b|huashu|smoothie[ -]design|gamma\b|canva\b|midjourney|figma\b|v0\b|lovable\b)|(?:huashu|smoothie)\s*·\s*design|huasheng\.ai\/huashu-design|花叔设计出品|由.{0,15}(?:AI|花叔设计)生成|(?:trial|evaluation) (?:version|copy) watermark/i

export async function inspect(frame) {
  return frame.evaluate(source => {
    const signature = new RegExp(source, 'i')
    const errors = new Set()
    const review = new Set()
    const key = el => el.localName + (el.id ? '#'+el.id : (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).map(c=>'.'+c).join(''))
    const scan = text => { if (text && signature.test(text)) errors.add('Possible tool credit') }
    scan(document.title)
    scan(document.body?.innerText)
    const root = document.documentElement
    if (root.scrollWidth > root.clientWidth + 1) errors.add('Horizontal page overflow by ' + (root.scrollWidth-root.clientWidth) + 'px')
    function visit(parent) {
      for (const el of parent.querySelectorAll('*')) {
        if (el.shadowRoot) { scan(el.shadowRoot.textContent); visit(el.shadowRoot) }
        if (!el.getClientRects().length) continue
        const css = getComputedStyle(el)
        if (css.visibility === 'hidden') continue
        for (const attr of ['alt','title','aria-label','href']) scan(el.getAttribute(attr))
        for (const pseudo of ['::before','::after']) scan(getComputedStyle(el,pseudo).content.replace(/^["']|["']$/g,''))
        if (el.localName === 'img' && el.complete && !el.naturalWidth) errors.add('Broken image ' + key(el))
        if (!el.clientWidth || !el.clientHeight || !el.textContent.trim()) continue
        // A one-pixel clipped live region deliberately has no visible content.
        if (el.clientWidth===1 && el.clientHeight===1 && css.position==='absolute' &&
            (css.clipPath!=='none' || css.clip!=='auto')) continue
        const clip = value => ['hidden','clip'].includes(value)
        if ((clip(css.overflowX) && el.scrollWidth > el.clientWidth + 2) ||
            (clip(css.overflowY) && el.scrollHeight > el.clientHeight + 2)) review.add('Check cropping ' + key(el))
      }
    }
    visit(document)
    for (const font of document.fonts) if (font.status === 'error') errors.add('Font failed ' + font.family)
    return {errors:[...errors], review:[...review]}
  }, marks.source)
}
