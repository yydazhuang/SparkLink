# SparkLink · 灵感相连

一个以本地 Markdown 文件为基础的个人知识库。用双链建立关系，用图谱发现关联，再按时间回看笔记里的事件。

A local Markdown workspace with linked notes, an interactive knowledge graph, mind maps, a timeline and optional Ollama integration.

![SparkLink 笔记工作台，示例内容](docs/preview.png)

## Windows 桌面版

在 [GitHub Releases](https://github.com/y285474315-debug/SparkLink/releases/latest) 下载名称以 `Windows-x64.exe` 结尾的文件，双击即可打开独立窗口。运行无需安装 Node.js 或打开浏览器。首次启动会解压内置运行环境，可能需要几秒钟。关闭窗口即可退出。

- 第一次使用会创建空库。按 **Ctrl+Shift+O** 可以打开笔记目录 `%APPDATA%\SparkLink\vault`。按 **Alt** 显示应用菜单。
- 从网页版迁移时，先备份原来的 `vault` 并退出两个版本。将原库里的笔记、子目录和 `attachments` 复制到桌面版的空库。若还需保留回收站，请核对自动清空设置后再迁移隐藏目录。浏览器中的草稿和偏好不会自动迁移。
- 更新时退出应用并替换 EXE。换电脑时需要另行复制笔记库。桌面版只在本机使用端口 47632，网页开发版使用 47631。
- v2.1.0 未使用 Windows 代码签名证书。请从本仓库下载，核对 Release 中的 SHA-256 值。AI 问答仍需另行配置本地 Ollama。

**Windows x64** · Download the portable EXE from Releases. Double-click to launch, then use Ctrl+Shift+O to open your local vault. No separate Node.js or browser installation is needed.

## 从源码启动网页版

使用 Node.js 24 和 npm。在 Windows 上使用 PowerShell，或使用支持 Node.js 的终端。

```sh
git clone https://github.com/y285474315-debug/SparkLink.git
cd SparkLink
npm ci --omit=dev
npm start
```

浏览器打开 [本地工作台](http://127.0.0.1:47631/)。首次启动自动创建空的 `vault/`。在终端按 Ctrl+C 停止。Windows 用户安装依赖后也可以双击「启动SparkLink.cmd」后台运行，并用「停止SparkLink.cmd」退出。不要同时运行两份副本。

**试用示例**　可选。在空库中执行 `npm run demo`，再刷新页面。脚本会生成 24 篇中文演示笔记，在非空库中拒绝写入。

**Web development**　Run `npm ci --omit=dev` and `npm start` with Node.js 24. Open the local workspace above. In Settings, use the globe menu to select English. Run `npm run demo` only with an empty vault to load sample notes.

## 构建 Windows x64 桌面版

在 Windows x64 上使用 Node.js 24 和 npm，安装完整开发依赖。初次构建需联网下载 Electron 和打包工具。

```sh
npm ci
npm run build:win
npm run test:win
```

输出位于 `dist/`。发布时只需分发顶层的 EXE。运行测试前请先退出桌面版。测试脚本使用临时用户目录，连续启动打包后的 EXE 两次，验证笔记和偏好保存。开发调试可执行 `npx install-electron` 后运行 `npm run desktop`，开发版和发布版默认共享桌面数据目录。

## 从一篇笔记开始

1. 创建「学习计划」，写下 `下周复习 [[主动回忆]]`。保存后点链接创建第二篇笔记，回看反向链接。
2. 在全局图谱上悬停查看直接关系，拖动节点体验弹性联动。在局部图谱内聚焦一篇笔记。
3. 用「记录事件」添加时间，或写下 `- [2026-04-14 20:15] 完成复习`，在时间轴查看。事件时间和文件修改时间分别标记。
4. 在思维导图中把分支关联到现有笔记。导图和布局保存在 Markdown 代码块里。

| [图谱交互](docs/graph-hover.png) | [思维导图](docs/mindmap.png) |
| --- | --- |
| ![直接关系](docs/graph-hover.png) | ![导图编辑器](docs/mindmap.png) |

还支持多级目录、拖放、录音和本地媒体附件、七种界面语言、十六套主题、昼夜切换和天气动画。详见[使用指南](docs/guide.md)。

## 回收站

默认**永不自动清空**。可选择 7、30、90 天，或自定义正整数小时、天数。从移入回收站开始计时。开启前会显示已到期的项目数量，确认后立即永久删除已到期内容。服务启动时和运行期间每分钟检查。文件夹按整项清理，独立附件目录不参与清理。

![自定义保留期，使用临时测试库](docs/retention.png)

## 本地数据和可选联网

- 笔记与媒体在 `vault/` 中以明文保存。请定期备份，包括隐藏目录。该目录、本机配置、日志和测试输出已加入忽略规则。请勿强制提交私人数据。
- 服务监听本机 127.0.0.1，没有账号隔离。仅供可信的个人电脑使用，勿直接转发到公网。
- 无需模型即可使用关键词检索。配置 Ollama 后，提问将向本机 11434 端口发送问题及相关笔记节选。建议使用本地模型。
- 天气为可选功能。选城或授权定位后会向 [Open-Meteo](https://open-meteo.com/en/docs) 提供近似坐标。地名源自 [GeoNames](https://www.geonames.org/)。数据根据 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 转换为天气动画，服务使用另受 [Open-Meteo 条款](https://open-meteo.com/en/terms) 约束。

## 开发和验证

| 入口 | 作用 |
| --- | --- |
| `desktop.cjs`、`package.json` | Electron 独立窗口、应用菜单、单实例、权限控制及 Windows 构建配置 |
| `server.mjs`、`vault.mjs` | 本地 HTTP 服务、笔记版本、目录、回收站及到期策略 |
| `attachments.mjs`、`weather.mjs` | 媒体文件分段读取、天气请求 |
| `public/app.js`、`public/studio.js` | 阅读工作台、图谱、媒体编辑、导图和时间轴 |
| `public/folders.js`、`public/languages.js` | 文件管理、多语言界面 |

以下测试需要先运行 `npm ci` 并安装 Microsoft Edge。测试脚本会创建独立的演示库，使用端口 47837，请依次执行。录音使用模拟设备。

```sh
npm test
npm test -- --trash
npm test -- --folders
npm test -- --motion
npm test -- --studio
```

## 致谢

项目的知识整理思路参考了 [Agent wiki](https://github.com/streetlightstartupnotes/agent-wiki)，双链及图谱交互参考了 Obsidian。本仓库为独立实现。运行时使用 [marked](https://github.com/markedjs/marked)、[DOMPurify](https://github.com/cure53/DOMPurify) 和 [Lucide](https://github.com/lucide-icons/lucide)，具体版本见锁文件。
