const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const http = require('node:http')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { launchBrowser, project } = require('./browser.cjs')

const review = path.join(project, 'review')
const action = (page, name) => page.locator(`[data-go="${name}"]`).first()

function observe(page, allowedOrigin) {
  const errors = []
  const external = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('request', request => {
    const url = new URL(request.url())
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== allowedOrigin) {
      external.push(url.href)
    }
  })
  return () => {
    assert.deepEqual(errors, [], '浏览器报错')
    assert.deepEqual(external, [], '运行页面发起了外部资源请求')
  }
}

async function captureReplacements(page) {
  await page.evaluate(() => camera('cat'))
  await page.waitForFunction(() => cam === 'cat' && !world.moving())
  await page.waitForFunction(() => world.friends.catHead.userData.aperture === 0)
  await page.waitForTimeout(220)
  await page.screenshot({ path: path.join(review, '05-橘猫趴睡.png') })
  await page.evaluate(() => pet('cat'))
  await page.waitForFunction(() => world.friends.catHead.userData.aperture > .85)
  await page.waitForTimeout(180)
  await page.screenshot({ path: path.join(review, '06-橘猫睁眼.png') })
  await action(page, 'pet-head').click()
  await page.waitForFunction(() => world.friends.catHead.userData.aperture < .2)
  await action(page, 'back').click()
  await page.waitForFunction(() => cam === 'room' && !world.moving())
  await page.evaluate(() => handle('star'))
  assert.equal(await page.locator('#ornamentMix').count(), 0)
  await page.waitForFunction(() => world.scene.getObjectByName('tree').children.filter(object =>
    object.name.startsWith('mochi-') && object.visible && object.scale.x > .99).length === 34)
  await page.waitForFunction(() => world.coords('photo-0') === null)
  await page.screenshot({ path: path.join(review, '08-树顶切换.png') })
  await page.evaluate(() => handle('star'))
  await page.waitForFunction(() => C.ornament === 'bauble' && world.scene.getObjectByName('tree').children.filter(object =>
    object.name.startsWith('bauble-') && object.visible && object.scale.x > .99).length === 24 && world.coords('photo-0') !== null)
  await page.evaluate(() => boxView())
  await page.locator('#key').waitFor()
  await page.waitForTimeout(360)
  await page.screenshot({ path: path.join(review, '07-冬青信匣.png') })
  await page.keyboard.press('Escape')
  await page.evaluate(() => camera('room'))
  await page.waitForFunction(() => cam === 'room' && !world.moving())
}

async function verifyEditor(browser, file) {
  const server = http.createServer((request, response) => {
    if (request.url === '/favicon.ico') return response.writeHead(204).end()
    if (request.url !== '/christmas-room/') return response.writeHead(404).end()
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(file)
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const origin = `http://127.0.0.1:${server.address().port}`
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    try {
      const page = await context.newPage()
      const noErrors = observe(page, origin)
      await page.goto(origin + '/christmas-room/')
      await page.locator('.mainbar').waitFor()
      assert.equal(await page.title(), '圣诞客厅 · 写给西米的冬夜来信')
      await page.screenshot({ path: path.join(review, '01-制作页.png') })
      await captureReplacements(page)
      await action(page, 'letterEdit').click()
      await page.locator('#to').fill('验收访客')
      await action(page, 'commit').click()
      await page.waitForFunction(() => C.to === '验收访客')
      await page.waitForFunction(() => new Promise(resolve => {
        const open = indexedDB.open('HollyRoom.release.1', 1)
        open.onerror = () => resolve(false)
        open.onsuccess = () => {
          const db = open.result
          const read = db.transaction('gifts').objectStore('gifts').get('current')
          read.onsuccess = () => {
            db.close()
            resolve(read.result?.config?.to === '验收访客')
          }
          read.onerror = () => {
            db.close()
            resolve(false)
          }
        }
      }), null, { timeout: 12000 })
      await page.reload()
      await page.locator('.mainbar').waitFor()
      await action(page, 'letterEdit').click()
      assert.equal(await page.locator('#to').inputValue(), '验收访客')
      noErrors()
      console.log('HTTP 子路径与浏览器草稿保存、刷新通过')
    } finally {
      await context.close()
    }
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
}

async function verifyGift(browser, { filename, mobile }) {
  const file = path.join(project, filename)
  const html = await fs.readFile(file, 'utf8')
  const dataMatch = html.match(/<script[^>]*id="data"[^>]*>([\s\S]*?)<\/script>/)
  assert.ok(dataMatch, filename + ' 缺少内嵌配置')
  const config = JSON.parse(dataMatch[1])
  assert.equal(config.to, '西米')
  assert.equal(config.from, '泡泡')
  assert.equal(config.photos.length, 13)
  assert.ok(config.photos.every(item => item.image.startsWith('data:image/') && !item.video))
  assert.equal(config.tracks.length, 2)
  assert.equal(config.introTrack, 0)
  assert.equal(config.roomTrack, 1)
  assert.equal(config.voice, '')
  assert.equal(config.box.pass, undefined)
  assert.ok(config.box.cipher)
  assert.equal(config.quality, mobile ? 0 : 1)
  assert.ok(!/<script[^>]*id="editor"/.test(html))
  assert.ok(html.includes('data:audio/mpeg;base64,'))
  assert.ok(html.includes('function winterFriends('), filename + ' 缺少橘猫')
  assert.ok(html.includes('function drawHollyLid('), filename + ' 缺少信匣印花')
  assert.ok(html.includes('function mountOrnaments('), filename + ' 缺少奶娃挂件')
  assert.ok(!html.includes('function makeFrostStar('), filename + ' 不应包含已移除的霜星挂饰')
  assert.ok(!/packedTabby|CW_cat1|燕叽盒子|const tinPrint|const pearlGeometry/.test(html))

  const context = await browser.newContext({
    offline: true,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
  })
  try {
    const page = await context.newPage()
    const noErrors = observe(page)
    await page.goto(pathToFileURL(file).href)
    await action(page, 'seal').click({ force: true })
    await action(page, 'enter').click()
    await action(page, 'skip').click()
    await page.waitForFunction(() => phase === 'room')
    assert.equal(await page.locator('#editor').count(), 0)
    await page.evaluate(() => world.toys.stationery.ready)
    await page.screenshot({ path: path.join(review, mobile ? '03-手机竖屏.png' : '02-收件人全景.png') })
    if (mobile) {
      await page.evaluate(() => camera('cat'))
      await page.waitForFunction(() => cam === 'cat' && !world.moving())
      const target = await page.evaluate(() => {
        const point = world.coords('pet-head')
        return { ...point, action: world.pick(point.x, point.y)?.action }
      })
      assert.equal(target.action, 'pet-head')
      await page.touchscreen.tap(target.x, target.y)
      await page.waitForFunction(() => world.friends.catHead.userData.awake > .8)
      await page.waitForFunction(() => world.friends.catHead.userData.awake === 0, null, { timeout: 8000 })
      await action(page, 'back').click()
      await page.waitForFunction(() => cam === 'room' && !world.moving())
    }
    await page.evaluate(() => boxView())
    await page.locator('#key').fill('0000')
    await action(page, 'unlock').click()
    await page.waitForFunction(() => document.getElementById('error')?.textContent.includes('不对'))
    await page.locator('#key').fill('1225')
    await action(page, 'unlock').click()
    await action(page, 'pickupEnvelope').click()
    await action(page, 'unfold').click()
    await action(page, 'turnCard').waitFor()
    if (!mobile) await page.screenshot({ path: path.join(review, '04-示例贺卡.png') })
    await action(page, 'turnCard').click()
    noErrors()
    console.log(`${filename}  离线拆信、入室、密码校验、贺卡翻面通过`)
  } finally {
    await context.close()
  }
  return Buffer.byteLength(html)
}

async function main() {
  await fs.mkdir(review, { recursive: true })
  const browser = await launchBrowser()
  try {
    console.log(`Chromium ${browser.version()}`)
    await verifyEditor(browser, await fs.readFile(path.join(project, 'index.html')))
    const full = await verifyGift(browser, { filename: '收件人示例.html', mobile: false })
    const mobile = await verifyGift(browser, { filename: '收件人示例_手机轻量版.html', mobile: true })
    assert.ok(mobile < full)
    console.log(`两份离线导出验收通过，完整版 ${full} bytes，手机轻量版 ${mobile} bytes`)
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
