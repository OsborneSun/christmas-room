const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require(process.env.PLAYWRIGHT_DIR || 'playwright')

const project = path.resolve(__dirname, '..')
const work = path.join(project, 'work')

async function launchBrowser({ software = false } = {}) {
  const downloadsPath = path.join(work, 'downloads')
  fs.mkdirSync(downloadsPath, { recursive: true })
  return chromium.launch({
    headless: true,
    ...(process.env.CHRISTMAS_BROWSER && { channel: process.env.CHRISTMAS_BROWSER }),
    ...(process.env.CHRISTMAS_CHROME_PATH && { executablePath: process.env.CHRISTMAS_CHROME_PATH }),
    downloadsPath,
    args: [
      '--disable-background-networking',
      '--mute-audio',
      software ? '--disable-webgl' : '--enable-unsafe-swiftshader',
    ],
  })
}

module.exports = { launchBrowser, project, work }
