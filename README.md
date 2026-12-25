# 圣诞客厅（Christmas Room）

一间可定制的 3D 圣诞客厅。拆开火漆信封、看粒子圣诞树与窗外落雪、摸炉边橘猫、翻开立体书、解锁冬青信匣，再把照片、实况视频、祝福、音乐和秘密信件打包成一个可离线打开的单文件 HTML 礼物。

## 主要功能与亮点

- **仪式感开场**：拆开火漆信封阅读入场信（支持附带拆信录音），信封飞入礼盒并化作 3D 星光粒子圣诞树，随后推门进入客厅。
- **3D 客厅全景互动**（支持桌面端与手机竖屏触控）：
  - **圣诞树与霜星挂饰**：轻点树枝切换树灯与彩灯；点树顶星可切换原创六角「霜星挂饰」与 MochiTree 青蛙混搭，并用滑块自由调节比例；支持 13 个挂树照片位及实况短视频播放。
  - **炉边橘猫**：靠近壁炉旁的原创虎斑橘猫，可分别摸头、摸身体、摸尾巴，触发睁眼、抬头、伸爪、舔嘴、甩尾等回应后再重新趴睡。
  - **小桌互动与冬青信匣**：旋转木马、胡桃夹子、热牛奶、曲奇、可翻页的 3D 立体书，以及带密码锁的「冬青信匣」（示例密码 `1225`），解锁后触发钥匙开锁、开盖、取信封和展开贺卡翻面。
  - **壁炉与窗景**：上下拖动调节炉火、拉圣诞袜、摇拐杖糖、点亮雪花水晶球、查看树下 6 个礼盒、敲响窗前双铃观看驯鹿雪橇与烟花，并可切换极光、3 种墙色与 3 档画质。
- **双曲风管弦配乐**：拆信开场播放梦幻管弦与钟琴名曲 *Aquarium*，进入客厅后平滑淡入温暖舒缓的小提琴与钢琴二重奏 *Simple Duet*（均为 Kevin MacLeod / `incompetech.com`，[CC BY 4.0](assets/demo-bgm/LICENSE.txt)）。同时内置 Web Audio 冬夜八音盒，并支持在网页内或本地曲库自由导入自定义音乐与 `.lrc` 歌词。
- **可视化制作与双版本离线导出**：支持浏览器 IndexedDB 草稿自动保存、草稿 JSON 导入导出、一键预览收件人视角，以及导出**完整版 HTML** 与**手机轻量版 HTML**（自动压缩照片与实况视频、默认流畅画质），收件人下载后断网即可用浏览器直接打开。

## 从源码构建

需要 Node.js 20 或更新版本。构建无需安装任何 npm 依赖，也无需 Blender：

```powershell
node build.cjs
```

构建脚本会读取 `src/`、`assets/`、`models/` 下的运行资源，生成单文件自包含的制作页 `index.html`。可以通过任意本地静态服务器打开，例如：

```powershell
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。

### 自定义私人曲库（仅本地使用）

在项目根目录新建 `bgm/` 文件夹（已被 `.gitignore` 忽略，不会提交到 Git），放入自定义音频文件及同名 `.lrc` 歌词后运行 `node build.cjs`，构建脚本会自动优先打包 `bgm/` 中的曲目；未创建 `bgm/` 时默认打包 `assets/demo-bgm/` 中的公开示例配乐。也可以直接在制作页的 **声音 → 曲库与添加歌曲** 中临时导入。

## 导出离线礼物与自动化验收

在制作页底部打开 **送礼**，即可预览收件人视角，或直接导出完整版 / 手机轻量版 HTML（支持勾选同时生成两版）。含实况照片的视频转码建议使用新版 Chrome 或 Edge，并在导出期间保持页面在前台。

如需命令行自动导出与浏览器回归验收，安装锁定的 Playwright 开发依赖：

```powershell
npm ci
npx playwright install chromium
npm run export
npm run verify
```

已安装 Chrome 或 Edge 的环境可通过 `$env:CHRISTMAS_BROWSER = 'chrome'`（或 `'msedge'`）直接调用本机浏览器，也可通过 `CHRISTMAS_CHROME_PATH` 指定可执行文件路径。自动导出默认同时生成 `收件人示例.html` 与 `收件人示例_手机轻量版.html`（单版可运行 `npm run export -- full` 或 `npm run export -- mobile`）。

验证实况转码可使用任意短视频运行：

```powershell
node tools/live-check.cjs <短视频路径>
```

## 部署到 GitHub Pages

本仓库已包含自动化部署工作流 [.github/workflows/pages.yml](.github/workflows/pages.yml)。推送到 GitHub 后：

1. 打开仓库的 **Settings → Pages**。
2. 将 **Build and deployment → Source** 设为 **GitHub Actions**。
3. 推送到 `main` 分支或手动触发 `Deploy Christmas Room to GitHub Pages` 工作流，即可自动构建并上线公开制作页。

## 许可证与第三方署名

- 本项目自有源码与原创素材采用 [MIT License](LICENSE)。
- 第三方开源与创作共用资源（Three.js r128、MochiTree 贴图、Hearth Digits 字体子集、Kevin MacLeod CC BY 4.0 示例配乐）沿用各自许可证，完整清单见 [ASSETS.md](ASSETS.md)。

示例配乐署名（CC BY 4.0）：
- *"Aquarium"* Kevin MacLeod (`incompetech.com`) — Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)
- *"Simple Duet"* Kevin MacLeod (`incompetech.com`) — Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)
