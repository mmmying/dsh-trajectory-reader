# dsh-trajectory-reader · DSH 轨迹解读

在 DeepSeek Harness 的会话视图里，给「对话」「轨迹」旁边加一个「轨迹解读」页签：把轨迹里的每一步写成一条看得懂的中文记录，点开某一条在右侧看详情。英文说明会自动用 Bing 翻译成中文，代码和命令保持原样。

> A DSH conversation View that explains each Trajectory record in plain Chinese, with per-step rows, a closable details pane, and Bing machine translation for English prose.

## 功能

- **一条一步**：左侧列表按「第 N 轮」分组，每一步只显示一次步骤号；每行显示类型标签、中文动作、时间和状态。
- **类型颜色与轨迹一致**：直接复用轨迹的 kind tag 配色（用户蓝、助手紫、工具琥珀、上下文绿、压缩中性）。
- **点击看详情**：右侧详情展示工具参数、原始 JSON、结果、退出码、嵌套调用、完整思考/回复；右上角或再次点击当前行即可关闭。
- **中文翻译**：英文的模型思考/回复、工具描述自动翻译；详情里可切换「原文 / 译文」。
- **代码与命令不动**：围栏代码块不会送去翻译；工具参数、命令、路径、JSON、工具返回结果全部原样保留。
- **长会话可用**：支持加载更早记录、只渲染最近 200 条、自动跟随最新内容并在手动上翻时暂停。

## 安装

这是一个 DSH profile bundle，仓库根目录就是包目录。

```bash
git clone https://github.com/mmmying/dsh-trajectory-reader.git
```

然后用 DSH 的 Plugin Manager 把这个目录作为 bundle 安装（`install_bundle`，target 指向克隆下来的绝对路径）。安装后重启/刷新 Web UI，在会话头部就能看到「轨迹解读」页签。

包名为 `dsh-trajectory-reader`，仓库名相同。

## 使用

1. 打开一个会话，点标题行里的「轨迹解读」。
2. 左侧按步骤浏览；数字表示第几步，同一步只显示一次。
3. 点任意一条，右侧打开详情；点「×」或再点一次该条收起详情。
4. 详情里的英文说明会显示「Bing 机器翻译」标记，可切换「原文 / 译文」。

## 翻译与隐私

- 翻译走浏览器直连 Bing 的免费匿名接口（`edge.microsoft.com`），**不消耗 DeepSeek token，也不会调用模型**。
- 只发送英文说明类文字；**围栏代码块不会发送**。工具参数、命令、路径、JSON、结果不翻译。
- 网络不可用或 Bing 限流时，翻译失败会回退显示原文，不影响主对话。
- 译文会持久缓存到本机 `localStorage`，重新进入视图或刷新页面都直接复用，同一条不会重复请求；长文本按 1600 字分块、最多 2 个并发。

## 兼容性

- 面向 DSH 0.2.1-rc.3 的 Web UI。
- 依赖轨迹插件提供的数据（`useTrajectory`）和 `conversation.view` 槽位。
- 纯前端插件，Host 侧为空（`index.js` 只导出 `apply`）。

## 目录结构

```
dsh-trajectory-reader/
├── client.js          # 视图、列表、详情、翻译
├── index.js           # Host 侧空实现
├── cordis.patch.yml   # 插入 trajectory-reader 插件行
├── locale/            # 插件列表用的中英文标题和描述
├── icon.svg
└── package.json
```

## License

MIT
