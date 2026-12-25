const fs = require('node:fs/promises')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { launchBrowser, project } = require('./browser.cjs')

const modes = {
  full: { download: '圣诞礼物.html', output: '收件人示例.html' },
  mobile: { download: '圣诞礼物_手机轻量版.html', output: '收件人示例_手机轻量版.html' },
}

async function exportGifts() {
  const mode = process.argv[2] || 'both'
  if (!['both', 'full', 'mobile'].includes(mode)) {
    throw new Error('用法：node tools/export.cjs [both|full|mobile]')
  }
  const targets = mode === 'both' ? Object.values(modes) : [modes[mode]]
  const index = path.join(project, 'index.html')
  await fs.access(index)
  const browser = await launchBrowser()
  try {
    const page = await browser.newPage({
      acceptDownloads: true,
      offline: true,
      viewport: { width: 1366, height: 768 },
    })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.goto(pathToFileURL(index).href)
    await page.locator('.mainbar [data-go="letterEdit"]').click()
    if (mode === 'both') await page.locator('#alsoMobile').check()
    const action = mode === 'mobile' ? 'exportMobile' : 'export'
    const downloads = targets.map(({ download }) => page.waitForEvent('download', {
      predicate: event => event.suggestedFilename() === download,
      timeout: 45000,
    }))
    let completed
    try {
      completed = await Promise.all([...downloads, page.locator(`[data-go="${action}"]`).click()])
    } catch (error) {
      throw new Error(`导出未完成。${errors.join(' | ') || error.message}`, { cause: error })
    }
    if (errors.length) throw new Error(errors.join(' | '))
    for (const [index, target] of targets.entries()) {
      const download = completed[index]
      const failure = await download.failure()
      if (failure) throw new Error(failure)
      const file = path.join(project, target.output)
      await download.saveAs(file)
      console.log(`${target.output}  ${(await fs.stat(file)).size} bytes`)
    }
  } finally {
    await browser.close()
  }
}

exportGifts().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
