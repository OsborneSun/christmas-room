const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { launchBrowser, project, work } = require('./browser.cjs')

async function giftVideo(file) {
  const html = await fs.readFile(file, 'utf8')
  const data = html.match(/<script[^>]*id="data"[^>]*>([\s\S]*?)<\/script>/)
  assert.ok(data, '缺少礼物配置')
  const config = JSON.parse(data[1])
  return config.photos[0].video
}

async function playVideo(page, url) {
  return page.evaluate(async url => {
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    const ready = new Promise((resolve, reject) => {
      video.onloadeddata = resolve
      video.onerror = () => reject(new Error('浏览器无法解码实况视频'))
    })
    video.src = url
    await ready
    await video.play()
    await new Promise(resolve => setTimeout(resolve, 220))
    video.pause()
    return { width: video.videoWidth, height: video.videoHeight, time: video.currentTime }
  }, url)
}

async function main() {
  if (!process.argv[2]) throw new Error('用法：node tools/live-check.cjs <用于测试的短视频.mp4>')
  const fixture = path.resolve(process.argv[2])
  const source = await fs.readFile(fixture)
  const browser = await launchBrowser()
  const names = ['圣诞礼物.html', '圣诞礼物_手机轻量版.html']
  const files = ['video-test-full.html', 'video-test-mobile.html'].map(name => path.join(work, name))
  const bytes = url => Buffer.from(url.split(',')[1], 'base64')
  try {
    const editor = await browser.newPage({ acceptDownloads: true, offline: true, viewport: { width: 1366, height: 768 } })
    const errors = []
    editor.on('pageerror', error => errors.push(error.message))
    editor.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    const action = name => editor.locator(`[data-go="${name}"]`).first()
    await editor.goto(pathToFileURL(path.join(project, 'index.html')).href)
    await action('menu-edit').click()
    await action('photoEdit').click()
    const [picker] = await Promise.all([editor.waitForEvent('filechooser'), action('attachVideo').click()])
    await picker.setFiles(fixture)
    await editor.locator('.live-preview-box').waitFor()
    await action('commit').click()
    await editor.waitForFunction(() => C.photos[0].video.startsWith('data:video/'))
    await action('letterEdit').click()
    await editor.locator('#alsoMobile').check()
    const waits = names.map(name => editor.waitForEvent('download', {
      predicate: download => download.suggestedFilename() === name,
      timeout: 60000,
    }))
    const downloads = await Promise.all([...waits, action('export').click()])
    await Promise.all(files.map((file, index) => downloads[index].saveAs(file)))

    const [full, mobile] = await Promise.all(files.map(giftVideo))
    assert.ok(bytes(full).equals(source), '完整版应保留原视频')
    assert.match(mobile, /^data:video\/(?:mp4|webm);base64,/)
    const recipient = await browser.newPage({
      offline: true,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    recipient.on('pageerror', error => errors.push(error.message))
    await recipient.goto(pathToFileURL(files[1]).href)
    const played = await playVideo(recipient, mobile)
    assert.ok(played.width && played.height, '手机导出必须包含可播放的视频轨')
    assert.ok(Math.max(played.width, played.height) <= 800, '手机视频最长边应不超过 800 像素')
    assert.ok(played.time > 0, '手机视频应能离线播放')
    await recipient.locator('[data-go="seal"]').click({ force: true })
    await recipient.locator('[data-go="enter"]').click()
    await recipient.locator('[data-go="skip"]').click()
    await recipient.waitForFunction(() => phase === 'room')
    await recipient.evaluate(() => showPhoto(0))
    await recipient.waitForFunction(() => world.live.isPlaying(0))
    assert.deepEqual(errors, [])
    console.log(`实况导出通过：完整版保留原始视频；手机版 ${mobile.split(';')[0]}，${played.width}×${played.height}，${bytes(mobile).length} bytes，可离线播放。`)
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
