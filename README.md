# 圣诞客厅（Christmas Room）

一间可以亲手布置、打包送人的 3D 圣诞客厅。

写一封带火漆的信，把照片、实况视频、喜欢的歌和藏在密码盒里的话都放进屋里，最后导出成一个单独的 HTML 文件——发给对方，下载后不用联网，直接用浏览器就能推门进来。

**[在线预览与制作（GitHub Pages）→](https://osbornesun.github.io/christmas-room/)**

![圣诞客厅全景](docs/preview-room.jpg)

## 客厅里有什么

整个场景兼容电脑和手机竖屏触控，从拆信到进屋，大大小小的摆件几乎都能点一点、玩一玩：

- **拆信与粒子开场**：先揭开火漆读一封入场信（可以附带一段拆信录音），信封随后收拢飞进礼盒，化作漫天星光与 3D 粒子圣诞树，再慢慢推门走进客厅。
- **圣诞树与挂照**：树上留了 13 个拍立得照片位，支持安卓和 Apple 实况照片——华为 / OPPO / 小米 / vivo 等实况原图上传后会自动提取动态视频；Apple 实况照片可以同时选中同名照片与 `.mov` 自动配对（支持 `.jpg` / `.heic`），或先在相册「存储为视频」后直接上传 `.mov` 自动取封面，也支持给任意照片单独「配实况视频」。点树枝可以切换暖金星芒和彩灯；点树顶星可以把满树挂件一键换成奶娃，再点一次切回彩球与照片。
- **炉边毛绒橘猫**：壁炉前的红丝绒垫子上趴着一只打盹的虎斑橘猫，凑近后可以分别摸摸头、摸身体、摸尾巴——它会睁眼抬头、抖耳朵、歪头眯眼蹭手、伸爪踩奶、回头甩尾，过一会儿又重新趴回去睡着。
- **小桌与冬青信匣**：桌上摆着旋转木马、胡桃夹子、热牛奶、曲奇和一本能翻页的 3D 立体书；旁边还有一只上了密码锁的「冬青信匣」（示例密码 `1225`），解开后会用钥匙打开盒盖，取出里面的信封和双面贺卡。
- **壁炉、窗外与氛围**：上下拖动可以调大或压小炉火，也能扯一扯圣诞袜、摇拐杖糖、点亮雪花水晶球、拆开树下的 6 个礼盒，或者敲响窗前双铃看窗外驯鹿雪橇和烟花；右上角随时切换窗外极光、3 种墙色和 3 档画质。
- **配乐与私人歌单**：推门后先响起轻盈梦幻的 *Aquarium*，随后平滑渐切到温暖的小提琴与钢琴二重奏 *Simple Duet*；也内置了 Web Audio 冬夜八音盒。制作时可以在网页里直接添加自己的歌曲，本地构建还支持自动读取同名 `.lrc` 歌词。

| <img src="docs/preview-cat.jpg" alt="炉边毛绒橘猫互动" width="100%"> | <img src="docs/preview-ornaments.jpg" alt="点击树顶星切换满树奶娃挂件" width="100%"> |
| :---: | :---: |
| 炉边毛绒橘猫：可以分别摸头、摸身体、摸尾巴 | 点树顶星一键换上满树奶娃，再点一次切回彩球与照片 |
| <img src="docs/preview-tinbox.jpg" alt="小桌上的立体书与冬青信匣" width="100%"> | <img src="docs/preview-card.jpg" alt="解锁冬青信匣后展开的双面贺卡" width="100%"> |
| 小桌上的 3D 立体书与带密码锁的「冬青信匣」 | 解开密码锁后，用钥匙开盒取出可翻面的贺卡 |

## 做成礼物送给对方

直接打开上面的在线页面（或本地构建后的 `index.html`）就能开始布置，不需要写代码：

1. 用底部工具栏的 **氛围 / 定制 / 声音** 替换照片、立牌文字、信件内容、密码盒提示和背景音乐。编辑内容会自动保存在当前浏览器里，也可以在 **展示 → 草稿管理** 导出 JSON 备份。
2. 点右下角 **送礼**，可以先点 **预览** 从收件人视角完整走一遍流程。
3. 确认没问题后，按需导出离线文件：
   - **完整版 HTML**：保留原图画质和完整曲库，适合电脑端浏览。
   - **手机轻量版 HTML**：自动压缩挂照与实况视频、仅保留开场曲和入室曲，并默认使用流畅画质，手机发文件、打开都更轻快（导出完整版时勾选对应选项即可一次生成两版）。
4. 把导出的 `.html` 发给对方，下载后用浏览器直接打开就行，全程不依赖网络。

> 如果挂照里带有实况视频，导出转码建议使用新版 Chrome 或 Edge，导出过程中保持页面在前台即可。

## 本地构建与自定义歌单

需要 Node.js 20 或更新版本。构建过程零 npm 依赖，直接跑一条命令即可：

```bash
node build.cjs
```

脚本会把 `src/`、`assets/`、`models/` 打包成一个自包含的制作页 `index.html`，起一个本地静态服务就能打开：

```bash
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。

### 打包自己的歌单和 `.lrc` 歌词

如果你想把私人曲库（连带滚动歌词）直接编进构建产物里，在项目根目录新建一个 `bgm/` 文件夹（已加入 `.gitignore`，不会误提交到 Git），放进音频文件和同名 `.lrc` 歌词，再运行 `node build.cjs` 即可：

- 存在 `bgm/` 时，构建会优先打包里面的曲目；
- 未创建 `bgm/` 时，默认使用 `assets/demo-bgm/` 里的公开示例配乐；
- 如果只想临时换几首歌，也可以直接在制作页的 **声音 → 曲库与添加歌曲** 里上传音频文件。

## 部署到 GitHub Pages

仓库已经带了自动构建部署工作流 [.github/workflows/pages.yml](.github/workflows/pages.yml)，Fork 或推送到你自己的 GitHub 仓库后：

1. 进入仓库的 **Settings → Pages**。
2. 将 **Build and deployment → Source** 设为 **GitHub Actions**。
3. 推送到 `main` 分支，或在 **Actions** 里手动运行 `Deploy Christmas Room to GitHub Pages`，完成后即可在线访问。

<details>
<summary>开发与自动化验收（命令行导出 / Playwright 回归测试）</summary>

如果需要通过命令行批量导出示例文件或跑浏览器回归验收，先安装锁定的 Playwright 开发依赖：

```bash
npm ci
npx playwright install chromium
npm run export
npm run verify
```

- 机器上已经装了 Chrome 或 Edge 的话，可以通过环境变量 `CHRISTMAS_BROWSER`（设为 `chrome` 或 `msedge`，例如 Windows PowerShell 下 `$env:CHRISTMAS_BROWSER = 'chrome'`）直接调用本机浏览器，也可以用 `CHRISTMAS_CHROME_PATH` 指定可执行文件路径。
- `npm run export` 默认同时导出 `收件人示例.html` 和 `收件人示例_手机轻量版.html`；只想导出单版可以运行 `npm run export -- full` 或 `npm run export -- mobile`。
- 单独测试实况视频转码可用任意短视频运行：

```bash
node tools/live-check.cjs <短视频路径>
```

</details>

## 素材与许可

- 本项目自有代码与自制素材采用 [MIT License](LICENSE)。
- 第三方开源组件与创作共用资源（Three.js r128、MochiTree 挂件贴图、Hearth Digits 字体子集、Kevin MacLeod 示例配乐）沿用各自许可证，完整清单见 [ASSETS.md](ASSETS.md)。

示例配乐署名（[CC BY 4.0](assets/demo-bgm/LICENSE.txt)）：
- *"Aquarium"* Kevin MacLeod (`incompetech.com`) — Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)
- *"Simple Duet"* Kevin MacLeod (`incompetech.com`) — Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)
