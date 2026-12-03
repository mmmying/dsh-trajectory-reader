/**
 * Client half of the trajectory-reader bundle.
 *
 * Registers the conversation View "解读" beside Chat and Trajectory: a compact
 * ledger with one row per step (in Chinese, naming the tool and what it did)
 * and a closable details pane on the right for the selected row. English prose
 * is machine-translated to Chinese through Bing from the browser; fenced code,
 * tool arguments, commands, and results are never translated.
 */
window.__ModuleLoader__.load({
  id: 'dsh-trajectory-reader',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'trajectoryReader'
    const VIEW_ID = 'trajectory-reader'
    const RENDER_PAGE = 200
    const TEXT_LIMIT = 280
    const FULL_LIMIT = 6000

    //#region locale dictionaries
    const zh = {
      'view.label': '轨迹解读',
      'view.title': '轨迹解读',
      'state.live': '实时',
      'state.loading': '正在读取轨迹…',
      'state.empty.title': '还没有可以解读的记录',
      'state.empty.body': '当前会话还没有轨迹记录。发起一轮对话后，这里会随轨迹实时更新。',
      'state.noTrajectory.title': '读取不到轨迹',
      'state.noTrajectory.body': '轨迹插件没有启用，无法读取本会话的轨迹记录。',
      'state.error.title': '会话加载失败',
      'state.error.body': '{message}（{code}）',
      'count.records': '{count} 条记录',
      'section.turn': '第 {turn} 轮',
      'section.step': '第 {step} 步',
      'record.you': '你的提问',
      'record.steering': '你的补充指令',
      'record.context': '上下文注入',
      'record.thinking': '模型思考',
      'record.reply': '模型回复',
      'record.tool': '工具调用',
      'record.toolResult': '工具结果',
      'record.compaction': '上下文压缩',
      'record.compactedRow': '历史被压缩成摘要',
      'record.streaming': '模型正在输出',
      'record.interrupted': '输出被中断',
      'record.subCall': '嵌套调用',
      'record.empty': '（没有文字内容）',
      'badge.user': '提问',
      'badge.steering': '补充',
      'badge.context': '注入',
      'badge.thinking': '思考',
      'badge.reply': '回复',
      'badge.tool': '工具',
      'badge.compaction': '压缩',
      'badge.partial': '输出',
      'status.running': '执行中…',
      'status.ok': '已完成',
      'status.error': '失败',
      'status.errorCode': '失败：{code}',
      'status.exit': '退出码 {code}',
      'meta.duration': '{seconds} 秒',
      'meta.outputTokens': '输出 {count} tokens',
      'meta.lines': '{count} 行',
      'meta.images': '{count} 张图片',
      'meta.files': '{count} 个文件',
      'meta.noOutput': '没有输出',
      'detail.params': '参数',
      'detail.raw': '原始 JSON',
      'detail.result': '结果',
      'detail.content': '内容',
      'detail.close': '关闭详情',
      'detail.fullResult': '查看完整结果',
      'detail.truncated': '内容过长，后面部分已省略。',
      'action.loadOlder': '加载更早的记录',
      'action.loadingOlder': '正在加载…',
      'action.showEarlier': '显示更早的 {count} 条',
      'action.toLatest': '回到最新',
      'label.file': '文件',
      'label.folder': '目录',
      'label.pattern': '匹配',
      'label.command': '命令',
      'label.query': '关键词',
      'label.url': '网址',
      'label.task': '任务',
      'label.question': '问题',
      'label.skill': '技能',
      'label.agent': '子代理',
      'label.job': '任务号',
      'label.session': '会话',
      'label.count': '数量',
      'label.range': '范围',
      'label.length': '长度',
      'label.method': '接口',
      'label.goal': '目标',
      'label.expression': '时间规则',
      'label.terminal': '终端',
      'list.separator': '、',
      'tool.read': '读取文件',
      'tool.readImage': '查看图片',
      'tool.write': '写入文件',
      'tool.edit': '修改文件',
      'tool.glob': '查找文件',
      'tool.grep': '搜索内容',
      'tool.pwsh': '运行 PowerShell 命令',
      'tool.bash': '运行 Shell 命令',
      'tool.skill': '加载技能说明',
      'tool.webSearch': '联网搜索',
      'tool.webFetch': '抓取网页',
      'tool.subagent': '派生子代理',
      'tool.workflow': '运行多 Agent 工作流',
      'tool.job': '管理后台任务',
      'tool.todo': '更新任务清单',
      'tool.present': '展示交付文件',
      'tool.ask': '向你提问',
      'tool.inspect': '查询 DSH 接口',
      'tool.cordis': '操作 DSH 插件运行时',
      'tool.goal': '更新目标',
      'tool.session': '查询会话记录',
      'tool.agent': '管理子代理',
      'tool.schedule': '管理定时提醒',
      'tool.terminal': '操作终端',
      'tool.team': '管理团队任务',
      'tool.lsp': '查询语言服务',
      'tool.other': '调用工具 {name}',
      'context.toolsAdded': '新增工具：{names}',
      'context.toolsRemoved': '移除工具：{names}',
      'compaction.body': '模型把过长的上下文压缩成了摘要，之后的步骤基于摘要继续。',
      'translate.auto': 'Bing 机器翻译',
      'translate.pending': '翻译中…',
      'translate.failed': '翻译失败，已显示原文。',
      'translate.english': '英文原文',
      'translate.showOriginal': '原文',
      'translate.showTranslation': '译文',
    }

    const en = {
      'view.label': 'Explained',
      'view.title': 'Trajectory, explained',
      'state.live': 'Live',
      'state.loading': 'Reading the trajectory…',
      'state.empty.title': 'Nothing to explain yet',
      'state.empty.body': 'This session has no trajectory records yet. Send a message and this panel follows along.',
      'state.noTrajectory.title': 'Trajectory is unavailable',
      'state.noTrajectory.body': 'The Trajectory plugin is not active, so its records cannot be read here.',
      'state.error.title': 'The session failed to load',
      'state.error.body': '{message} ({code})',
      'count.records': '{count} records',
      'section.turn': 'Turn {turn}',
      'section.step': 'Step {step}',
      'record.you': 'You asked',
      'record.steering': 'Your follow-up',
      'record.context': 'Context injected',
      'record.thinking': 'Model thinking',
      'record.reply': 'Model reply',
      'record.tool': 'Tool call',
      'record.toolResult': 'Tool result',
      'record.compaction': 'Context compacted',
      'record.compactedRow': 'History was compacted into a summary',
      'record.streaming': 'The model is writing',
      'record.interrupted': 'The output was interrupted',
      'record.subCall': 'Nested calls',
      'record.empty': '(no text content)',
      'badge.user': 'Question',
      'badge.steering': 'Follow-up',
      'badge.context': 'Context',
      'badge.thinking': 'Thinking',
      'badge.reply': 'Reply',
      'badge.tool': 'Tool',
      'badge.compaction': 'Compact',
      'badge.partial': 'Writing',
      'status.running': 'Running…',
      'status.ok': 'Done',
      'status.error': 'Failed',
      'status.errorCode': 'Failed: {code}',
      'status.exit': 'exit code {code}',
      'meta.duration': '{seconds}s',
      'meta.outputTokens': '{count} output tokens',
      'meta.lines': '{count} lines',
      'meta.images': '{count} images',
      'meta.files': '{count} files',
      'meta.noOutput': 'No output',
      'detail.params': 'Parameters',
      'detail.raw': 'Raw JSON',
      'detail.result': 'Result',
      'detail.content': 'Content',
      'detail.close': 'Close details',
      'detail.fullResult': 'Show the full result',
      'detail.truncated': 'The content is long; the rest is omitted.',
      'action.loadOlder': 'Load earlier records',
      'action.loadingOlder': 'Loading…',
      'action.showEarlier': 'Show {count} earlier',
      'action.toLatest': 'Back to latest',
      'label.file': 'File',
      'label.folder': 'Folder',
      'label.pattern': 'Match',
      'label.command': 'Command',
      'label.query': 'Query',
      'label.url': 'URL',
      'label.task': 'Task',
      'label.question': 'Question',
      'label.skill': 'Skill',
      'label.agent': 'Subagent',
      'label.job': 'Job',
      'label.session': 'Session',
      'label.count': 'Count',
      'label.range': 'Range',
      'label.length': 'Length',
      'label.method': 'Endpoint',
      'label.goal': 'Goal',
      'label.expression': 'Schedule',
      'label.terminal': 'Terminal',
      'list.separator': ', ',
      'tool.read': 'Read file',
      'tool.readImage': 'View image',
      'tool.write': 'Write file',
      'tool.edit': 'Edit file',
      'tool.glob': 'Find files',
      'tool.grep': 'Search contents',
      'tool.pwsh': 'Run a PowerShell command',
      'tool.bash': 'Run a shell command',
      'tool.skill': 'Load skill instructions',
      'tool.webSearch': 'Search the web',
      'tool.webFetch': 'Fetch a web page',
      'tool.subagent': 'Spawn a subagent',
      'tool.workflow': 'Run a multi-agent workflow',
      'tool.job': 'Manage background jobs',
      'tool.todo': 'Update the task list',
      'tool.present': 'Present deliverable files',
      'tool.ask': 'Ask you a question',
      'tool.inspect': 'Inspect DSH interfaces',
      'tool.cordis': 'Drive the DSH plugin runtime',
      'tool.goal': 'Update the goal',
      'tool.session': 'Search session records',
      'tool.agent': 'Manage subagents',
      'tool.schedule': 'Manage scheduled reminders',
      'tool.terminal': 'Drive a terminal',
      'tool.team': 'Manage team tasks',
      'tool.lsp': 'Query the language service',
      'tool.other': 'Call tool {name}',
      'context.toolsAdded': 'Tools added: {names}',
      'context.toolsRemoved': 'Tools removed: {names}',
      'compaction.body': 'The model compacted long context into a summary; later steps build on it.',
      'translate.auto': 'Bing machine translation',
      'translate.pending': 'Translating…',
      'translate.failed': 'Translation failed; showing the original.',
      'translate.english': 'English original',
      'translate.showOriginal': 'Original',
      'translate.showTranslation': 'Translation',
    }
    //#endregion

    //#region stylesheet
    const CSS = [
      '.dtr-root{box-sizing:border-box;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5}',
      '.dtr-head{flex:none;padding:8px 16px;border-bottom:.5px solid var(--dsw-alias-border-l1)}',
      '.dtr-headInner{display:flex;align-items:center;flex-wrap:wrap;gap:8px;width:100%}',
      '.dtr-glyph{flex:none;color:var(--dsw-alias-label-secondary)}',
      '.dtr-panelTitle{font-size:13px;font-weight:600;white-space:nowrap}',
      '.dtr-live{display:inline-flex;align-items:center;gap:5px;color:var(--dsw-alias-state-warn-primary);font-size:11px;white-space:nowrap}',
      '.dtr-liveDot{width:6px;height:6px;border-radius:50%;background:currentColor;animation:dtrPulse 1.4s ease-in-out infinite}',
      '@keyframes dtrPulse{0%,100%{opacity:.3}50%{opacity:1}}',
      '.dtr-actions{margin-left:auto;display:flex;align-items:center;flex-wrap:wrap;gap:6px}',
      '.dtr-count{color:var(--dsw-alias-label-secondary);font-size:11px;white-space:nowrap}',
      '.dtr-body{box-sizing:border-box;flex:1 1 auto;min-height:0;display:flex;width:100%;padding:0 16px calc(var(--dsh-composer-height, 152px) + 16px)}',
      '.dtr-left{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 0 12px}',
      '.dtr-bodySplit .dtr-left{flex:0 0 clamp(260px, 32%, 380px);border-right:.5px solid var(--dsw-alias-border-l1);padding-right:12px}',
      '.dtr-right{flex:1 1 auto;min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 0 24px 18px}',
      '.dtr-rightInner{width:100%}',
      '.dtr-turn{display:flex;align-items:center;gap:8px;margin:12px 0 6px;color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:500}',
      '.dtr-turn::after{content:"";flex:1;border-top:.5px solid var(--dsw-alias-border-l1)}',
      '.dtr-row{box-sizing:border-box;display:flex;align-items:flex-start;gap:8px;width:100%;text-align:left;background:transparent;border:0;border-radius:8px;padding:5px 8px;cursor:pointer;font:inherit;color:inherit}',
      '.dtr-row:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.dtr-row:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}',
      '.dtr-rowActive{background:var(--dsw-alias-bg-layer-2)}',
      '.dtr-rowActive .dtr-rowTitle{font-weight:600}',
      '.dtr-rowStep{flex:none;width:15px;text-align:right;font-size:10px;line-height:19px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}',
      '.dtr-rowKind{box-sizing:border-box;display:inline-flex;align-items:center;flex:none;height:19px;padding:0 5px;border-radius:var(--dsw-radius-xs);font-size:10px;font-weight:650;line-height:16px;letter-spacing:.035em;white-space:nowrap;color:var(--dtr-kind-color,var(--dsw-alias-label-secondary));background:var(--dtr-kind-bg,var(--dsw-alias-bg-module-platform))}',
      '.dtr-kind-user,.dtr-kind-steering{--dtr-kind-color:var(--dsw-alias-state-business-primary);--dtr-kind-bg:var(--dsw-alias-state-business-tertiary)}',
      '.dtr-kind-context{--dtr-kind-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 68%, var(--dsw-alias-label-secondary));--dtr-kind-bg:var(--dsw-alias-state-success-tertiary)}',
      '.dtr-kind-compaction{--dtr-kind-color:var(--dsw-alias-label-secondary);--dtr-kind-bg:var(--dsw-alias-bg-module-platform)}',
      '.dtr-kind-tool{--dtr-kind-color:var(--dsw-alias-state-warn-label);--dtr-kind-bg:var(--dsw-alias-state-warn-tertiary)}',
      '.dtr-kind-thinking,.dtr-kind-reply,.dtr-kind-partial,.dtr-kind-images,.dtr-kind-empty{--dtr-kind-color:color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color) 60%, var(--dsw-alias-state-error-secondary));--dtr-kind-bg:color-mix(in srgb, color-mix(in srgb, var(--dsw-alias-brand-primary-new-colorprimary-new-color) 55%, var(--dsw-alias-state-error-secondary)) 15%, var(--dsw-alias-bg-layer-1))}',
      '.dtr-rowMain{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}',
      '.dtr-rowTitle{font-size:12.5px;line-height:1.45;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.dtr-rowMeta{display:flex;align-items:center;gap:6px;min-width:0;font-size:10.5px;line-height:1.4;color:var(--dsw-alias-label-secondary);overflow:hidden;white-space:nowrap}',
      '.dtr-rowMetaPart{flex:none}',
      '.dtr-detail{display:flex;flex-direction:column}',
      '.dtr-detailHead{display:flex;align-items:flex-start;gap:12px;margin-bottom:6px}',
      '.dtr-detailHeadMain{min-width:0;flex:1}',
      '.dtr-detailKind{font-size:11px;color:var(--dtr-kind-color,var(--dsw-alias-label-secondary))}',
      '.dtr-detailTitle{font-size:15px;font-weight:600;line-height:1.5;margin-top:2px;overflow-wrap:anywhere}',
      '.dtr-detailMeta{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:4px}',
      '.dtr-detailClose{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;margin-top:-2px}',
      '.dtr-detailClose:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}',
      '.dtr-detailClose:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dtr-section{margin-top:14px}',
      '.dtr-sectionTitle{margin:0 0 4px;font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary)}',
      '.dtr-text{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 0;font-size:12.5px;line-height:1.65}',
      '.dtr-translateBar{display:flex;align-items:center;gap:8px;margin-top:4px}',
      '.dtr-translateTag{font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
      '.dtr-linkButton{font:inherit;font-size:10.5px;color:var(--dsw-alias-brand-primary);background:none;border:0;padding:0;cursor:pointer}',
      '.dtr-linkButton:hover{text-decoration:underline}',
      '.dtr-linkButton:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;border-radius:4px}',
      '.dtr-pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 0;padding:6px 8px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font:11.5px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;max-height:320px;overflow:auto}',
      '.dtr-faint{margin:4px 0 0;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1.5}',
      '.dtr-line{display:flex;gap:6px;margin-top:3px;font-size:11.5px;line-height:1.5}',
      '.dtr-lineLabel{flex:none;color:var(--dsw-alias-label-secondary)}',
      '.dtr-lineValue{min-width:0;overflow-wrap:anywhere;color:var(--dsw-alias-label-primary)}',
      '.dtr-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
      '.dtr-details{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-secondary)}',
      '.dtr-details>summary{cursor:pointer;user-select:none;width:fit-content}',
      '.dtr-details>summary:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;border-radius:4px}',
      '.dtr-result{margin-top:2px}',
      '.dtr-resultHead{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:10.5px}',
      '.dtr-status{font-weight:500}',
      '.dtr-status-ok{color:var(--dsw-alias-state-success-primary)}',
      '.dtr-status-error{color:var(--dsw-alias-state-error-primary)}',
      '.dtr-status-warn{color:var(--dsw-alias-state-warn-primary)}',
      '.dtr-subs{margin-top:10px;padding-left:8px;border-left:2px solid var(--dsw-alias-border-l2)}',
      '.dtr-subsTitle{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-bottom:2px}',
      '.dtr-sub{display:flex;gap:6px;align-items:baseline;font-size:11px;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}',
      '.dtr-subMark{color:var(--dsw-alias-label-secondary);flex:none}',
      '.dtr-emptyWrap{box-sizing:border-box;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 24px calc(var(--dsh-composer-height, 152px) + 16px)}',
      '.dtr-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:28px 22px;text-align:center;color:var(--dsw-alias-label-secondary)}',
      '.dtr-emptyGlyph{color:var(--dsw-alias-label-secondary);opacity:.7;margin-bottom:2px}',
      '.dtr-emptyTitle{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600}',
      '.dtr-emptyBody{font-size:12px;line-height:1.6;max-width:300px}',
      '.dtr-button{font:inherit;font-size:11.5px;color:var(--dsw-alias-label-secondary);background:transparent;border:.5px solid var(--dsw-alias-border-l1);border-radius:6px;padding:3px 8px;cursor:pointer}',
      '.dtr-button:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}',
      '.dtr-button:disabled{opacity:.6;cursor:default}',
      '.dtr-button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '@media (max-width:820px){.dtr-body{padding:0 12px calc(var(--dsh-composer-height, 152px) + 16px)}.dtr-bodySplit{flex-direction:column}.dtr-bodySplit .dtr-left{flex:0 1 auto;max-height:42%;border-right:0;border-bottom:.5px solid var(--dsw-alias-border-l1);padding:4px 0 8px}.dtr-bodySplit .dtr-right{flex:1 1 auto;padding:10px 0 0}}',
      '@media (prefers-reduced-motion:reduce){.dtr-liveDot{animation:none}}',
    ].join('\n')
    //#endregion

    //#region helpers
    function asString(value) {
      if (typeof value === 'string') return value
      if (value === undefined || value === null) return ''
      try {
        return JSON.stringify(value)
      } catch {
        return String(value)
      }
    }

    function clip(text, limit) {
      if (typeof text !== 'string') return ''
      return text.length > limit ? text.slice(0, limit) + '…' : text
    }

    function oneLine(text, limit) {
      const flat = String(text === undefined || text === null ? '' : text).replace(/\s+/g, ' ').trim()
      return clip(flat, limit)
    }

    function basename(path) {
      if (typeof path !== 'string' || path === '') return ''
      const parts = path.split(/[\\/]/).filter(Boolean)
      const last = parts[parts.length - 1]
      return last === undefined ? path : last
    }

    function safeJson(raw) {
      if (typeof raw !== 'string' || raw.trim() === '') return undefined
      try {
        return JSON.parse(raw)
      } catch {
        return undefined
      }
    }

    function formattedJson(raw) {
      const parsed = safeJson(raw)
      if (parsed === undefined) return typeof raw === 'string' ? raw : ''
      try {
        return JSON.stringify(parsed, null, 2)
      } catch {
        return String(raw)
      }
    }

    function finiteTime(value) {
      return typeof value === 'number' && Number.isFinite(value) ? value : null
    }

    function pad2(value) {
      return value < 10 ? '0' + value : String(value)
    }

    function formatClock(ms) {
      const time = finiteTime(ms)
      if (time === null) return ''
      const date = new Date(time)
      return pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds())
    }

    function formatSeconds(seconds) {
      if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return ''
      if (seconds < 10) return seconds.toFixed(1)
      if (seconds < 60) return String(Math.round(seconds))
      const minutes = Math.floor(seconds / 60)
      const rest = Math.round(seconds % 60)
      return minutes + 'm ' + rest + 's'
    }

    function countLines(text) {
      if (typeof text !== 'string' || text === '') return 0
      return text.split('\n').length
    }

    function contentText(blocks) {
      const parts = []
      for (const block of blocks) {
        if (block !== null && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string') {
          parts.push(block.text)
        }
      }
      return parts.join('\n').trim()
    }

    function attachmentCounts(blocks) {
      let images = 0
      let files = 0
      for (const block of blocks) {
        if (block === null || typeof block !== 'object') continue
        if (block.type === 'image') images += 1
        else if (block.type === 'file') files += 1
      }
      return { images, files }
    }

    function resultText(node) {
      const blocks = Array.isArray(node.content) ? node.content : []
      const parts = []
      for (const block of blocks) {
        if (block !== null && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string') {
          parts.push(block.text)
        }
      }
      return parts.join('\n').trim()
    }

    function resultImageCount(node) {
      const blocks = Array.isArray(node.content) ? node.content : []
      let count = 0
      for (const block of blocks) {
        if (block !== null && typeof block === 'object' && block.type === 'image') count += 1
      }
      return count
    }
    //#endregion

    //#region translation (Bing, called directly from the browser)
    const TRANSLATE_ENDPOINT = 'https://edge.microsoft.com/translate/translatetext?from=&to=zh-Hans'
    const TRANSLATE_CHUNK_CHARS = 1600
    const TRANSLATE_CONCURRENCY = 2
    const TRANSLATE_TIMEOUT_MS = 15000
    const TRANSLATION_STORAGE_KEY = 'dsh-trajectory-reader.translations.v1'
    const TRANSLATION_STORAGE_LIMIT = 600
    const TRANSLATION_STORAGE_CHARS = 600000
    const translationCache = new Map()
    const translationStore = loadTranslationStore()
    const translationQueue = []
    let translationActive = 0
    let translationSaveTimer = null

    /** True when a string is mostly Latin prose, so machine translation makes sense. */
    function needsTranslation(text) {
      if (typeof text !== 'string') return false
      const value = text.trim()
      if (value === '') return false
      const cjk = (value.match(/[\u3400-\u9fff]/g) || []).length
      const latin = (value.match(/[A-Za-z]/g) || []).length
      return latin >= 8 && latin > cjk * 2
    }

    /** Split prose from fenced code so code is never sent to the translator. */
    function splitProseSegments(text) {
      const parts = []
      const pattern = /```[\s\S]*?```/g
      let last = 0
      let match
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > last) parts.push({ code: false, text: text.slice(last, match.index) })
        parts.push({ code: true, text: match[0] })
        last = match.index + match[0].length
      }
      if (last < text.length) parts.push({ code: false, text: text.slice(last) })
      return parts
    }

    function splitTranslateChunks(text, limit) {
      const chunks = []
      let rest = text
      while (rest.length > limit) {
        let cut = rest.lastIndexOf('\n', limit)
        if (cut < limit * 0.4) cut = rest.lastIndexOf('。', limit)
        if (cut < limit * 0.4) cut = rest.lastIndexOf('. ', limit)
        if (cut < limit * 0.4) cut = limit
        else cut += 1
        chunks.push(rest.slice(0, cut))
        rest = rest.slice(cut)
      }
      if (rest !== '') chunks.push(rest)
      return chunks
    }

    async function bingTranslate(text) {
      if (typeof fetch !== 'function') throw new Error('fetch is unavailable')
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), TRANSLATE_TIMEOUT_MS)
      try {
        const response = await fetch(TRANSLATE_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify([text]),
          signal: controller.signal,
        })
        if (response.ok !== true) throw new Error('translation request failed with HTTP ' + response.status)
        const payload = await response.json()
        const first = Array.isArray(payload) ? payload[0] : undefined
        const translations = first !== null && typeof first === 'object' ? first.translations : undefined
        if (!Array.isArray(translations) || translations.length === 0) {
          throw new Error('translation response has no translations')
        }
        const value = translations
          .map((entry) => (entry !== null && typeof entry === 'object' && typeof entry.text === 'string' ? entry.text : ''))
          .join('')
        if (value === '') throw new Error('translation response has no text')
        return value
      } finally {
        clearTimeout(timer)
      }
    }

    function pumpTranslations() {
      while (translationActive < TRANSLATE_CONCURRENCY && translationQueue.length > 0) {
        const job = translationQueue.shift()
        translationActive += 1
        bingTranslate(job.text).then(job.resolve, job.reject).finally(() => {
          translationActive -= 1
          pumpTranslations()
        })
      }
    }

    function enqueueTranslation(text) {
      return new Promise((resolve, reject) => {
        translationQueue.push({ text, resolve, reject })
        pumpTranslations()
      })
    }

    async function translateProse(text) {
      const parts = splitProseSegments(text)
      const out = []
      for (const part of parts) {
        if (part.code === true || part.text.trim() === '') {
          out.push(part.text)
          continue
        }
        const translated = []
        for (const chunk of splitTranslateChunks(part.text, TRANSLATE_CHUNK_CHARS)) {
          translated.push(await enqueueTranslation(chunk))
        }
        out.push(translated.join(''))
      }
      return out.join('')
    }

    function requestTranslation(text) {
      let record = translationCache.get(text)
      if (record !== undefined) return record
      const stored = translationStore.get(translationStorageKey(text))
      if (typeof stored === 'string' && stored !== '') {
        record = { status: 'ok', value: stored, promise: Promise.resolve(stored) }
        translationCache.set(text, record)
        return record
      }
      record = { status: 'pending', value: undefined, promise: undefined }
      translationCache.set(text, record)
      record.promise = translateProse(text).then(
        (value) => {
          record.status = 'ok'
          record.value = value
          if (typeof value === 'string' && value !== '') {
            translationStore.set(translationStorageKey(text), value)
            scheduleTranslationSave()
          }
          return value
        },
        (error) => {
          record.status = 'error'
          throw error
        },
      )
      record.promise.catch(() => {})
      return record
    }

    /** Load completed translations persisted by an earlier page or plugin reload. */
    function loadTranslationStore() {
      const map = new Map()
      try {
        if (typeof localStorage === 'undefined') return map
        const raw = localStorage.getItem(TRANSLATION_STORAGE_KEY)
        if (raw === null || raw === '') return map
        const data = JSON.parse(raw)
        const entries = data !== null && typeof data === 'object' ? data.entries : undefined
        if (entries === null || typeof entries !== 'object') return map
        for (const key of Object.keys(entries)) {
          const value = entries[key]
          if (typeof value === 'string' && value !== '') map.set(key, value)
        }
      } catch {
        // Private mode or corrupt storage: keep the in-memory cache only.
      }
      return map
    }

    function translationStorageKey(text) {
      let first = 0x811c9dc5
      let second = 0x9e3779b9
      for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index)
        first = Math.imul(first ^ code, 0x01000193)
        second = Math.imul(second ^ (code + index), 0x85ebca6b)
      }
      return (first >>> 0).toString(16).padStart(8, '0') + (second >>> 0).toString(16).padStart(8, '0')
    }

    function scheduleTranslationSave() {
      if (typeof localStorage === 'undefined' || translationSaveTimer !== null) return
      translationSaveTimer = setTimeout(() => {
        translationSaveTimer = null
        persistTranslationStore()
      }, 400)
    }

    function persistTranslationStore() {
      try {
        if (typeof localStorage === 'undefined') return
        const keys = Array.from(translationStore.keys())
        const entries = {}
        let count = 0
        let chars = 0
        for (let index = keys.length - 1; index >= 0 && count < TRANSLATION_STORAGE_LIMIT; index -= 1) {
          const key = keys[index]
          const value = translationStore.get(key)
          if (typeof value !== 'string' || value === '') continue
          if (chars + value.length > TRANSLATION_STORAGE_CHARS) {
            translationStore.delete(key)
            continue
          }
          entries[key] = value
          chars += value.length
          count += 1
        }
        localStorage.setItem(TRANSLATION_STORAGE_KEY, JSON.stringify({ v: 1, entries }))
      } catch {
        // Quota exceeded or storage unavailable; the in-memory cache still works.
      }
    }

    /** Subscribe a component to one text's machine translation; disabled means idle. */
    function useTranslation(text, enabled) {
      const [state, setState] = React.useState({ status: 'idle', value: undefined })
      React.useEffect(() => {
        if (enabled !== true || typeof text !== 'string' || needsTranslation(text) !== true) {
          setState((current) => (current.status === 'idle' ? current : { status: 'idle', value: undefined }))
          return undefined
        }
        let live = true
        const record = requestTranslation(text)
        if (record.status === 'ok') {
          setState({ status: 'ok', value: record.value })
          return undefined
        }
        if (record.status === 'error') {
          setState({ status: 'error', value: undefined })
          return undefined
        }
        setState({ status: 'pending', value: undefined })
        record.promise.then(
          (value) => {
            if (live) setState({ status: 'ok', value })
          },
          () => {
            if (live) setState({ status: 'error', value: undefined })
          },
        )
        return () => {
          live = false
        }
      }, [text, enabled])
      return state
    }
    //#endregion

    //#region tool descriptions
    function toolDetails(name, argsRaw, t) {
      const args = safeJson(argsRaw) ?? {}
      const lines = []
      let title = ''
      let target = ''
      let code = ''
      const push = (label, value, translate) => {
        if (value === undefined || value === null) return
        const text = typeof value === 'string' ? value : asString(value)
        if (text === '') return
        lines.push({ label, value: text, translate: translate === true })
      }
      const separator = t('list.separator')

      switch (name) {
        case 'read':
        case 'read_image': {
          title = t(name === 'read' ? 'tool.read' : 'tool.readImage')
          const path = args.file_path ?? args.path
          target = basename(path)
          push(t('label.file'), path)
          if (typeof args.offset === 'number' || typeof args.limit === 'number') {
            const offset = typeof args.offset === 'number' ? args.offset : 0
            const limit = typeof args.limit === 'number' ? args.limit : 0
            push(t('label.range'), limit > 0 ? offset + ' – ' + (offset + limit) : String(offset))
          }
          break
        }
        case 'write': {
          title = t('tool.write')
          target = basename(args.file_path ?? args.path)
          push(t('label.file'), args.file_path ?? args.path)
          if (typeof args.content === 'string') push(t('label.length'), t('meta.lines', { count: countLines(args.content) }))
          break
        }
        case 'edit': {
          title = t('tool.edit')
          target = basename(args.file_path ?? args.path)
          push(t('label.file'), args.file_path ?? args.path)
          break
        }
        case 'glob': {
          title = t('tool.glob')
          target = typeof args.pattern === 'string' ? args.pattern : ''
          push(t('label.pattern'), args.pattern)
          push(t('label.folder'), args.path)
          break
        }
        case 'grep': {
          title = t('tool.grep')
          target = typeof args.pattern === 'string' ? clip(args.pattern, 48) : ''
          push(t('label.pattern'), args.pattern)
          push(t('label.folder'), args.path)
          if (typeof args.include === 'string') push(t('label.file'), args.include)
          break
        }
        case 'pwsh':
        case 'bash': {
          title = t(name === 'pwsh' ? 'tool.pwsh' : 'tool.bash')
          code = clip(typeof args.command === 'string' ? args.command : '', 1200)
          push(t('label.task'), args.description, true)
          break
        }
        case 'skill': {
          title = t('tool.skill')
          target = typeof args.name === 'string' ? args.name : ''
          push(t('label.skill'), args.name)
          break
        }
        case 'web_search': {
          title = t('tool.webSearch')
          const queries = Array.isArray(args.queries) ? args.queries : typeof args.query === 'string' ? [args.query] : []
          target = clip(queries.filter((value) => typeof value === 'string').join(separator), 60)
          if (target !== '') push(t('label.query'), target)
          break
        }
        case 'web_fetch': {
          title = t('tool.webFetch')
          target = typeof args.url === 'string' ? clip(args.url, 60) : ''
          push(t('label.url'), args.url)
          break
        }
        case 'subagent':
        case 'subagent_fork':
        case 'spawn_teammate': {
          title = t('tool.subagent')
          target = typeof args.description === 'string' ? args.description : ''
          push(t('label.task'), args.description, true)
          if (typeof args.prompt === 'string') code = clip(args.prompt, 600)
          break
        }
        case 'workflow': {
          title = t('tool.workflow')
          target = args.meta !== null && typeof args.meta === 'object' && typeof args.meta.name === 'string' ? args.meta.name : ''
          push(t('label.task'), target)
          push(t('label.task'), args.description, true)
          break
        }
        case 'send_message': {
          title = t('tool.agent')
          push(t('label.agent'), args.agent_id)
          if (typeof args.message === 'string') code = clip(args.message, 500)
          break
        }
        case 'list_agents':
        case 'interrupt_agent':
        case 'wait_agent':
        case 'list_subagent_models': {
          title = t('tool.agent')
          push(t('label.agent'), args.agent_id)
          break
        }
        case 'job_output':
        case 'job_kill':
        case 'job_list': {
          title = t('tool.job')
          push(t('label.job'), args.job_id)
          break
        }
        case 'todo_write': {
          title = t('tool.todo')
          if (Array.isArray(args.todos)) push(t('label.count'), t('count.records', { count: args.todos.length }))
          break
        }
        case 'present': {
          title = t('tool.present')
          const files = Array.isArray(args.files) ? args.files : []
          for (const file of files.slice(0, 3)) {
            if (file !== null && typeof file === 'object' && typeof file.path === 'string') {
              push(t('label.file'), file.path)
            }
          }
          break
        }
        case 'ask_user_question': {
          title = t('tool.ask')
          const questions = Array.isArray(args.questions) ? args.questions : []
          const first = questions[0]
          if (first !== null && typeof first === 'object' && typeof first.question === 'string') {
            target = clip(first.question, 60)
            push(t('label.question'), first.question, true)
          }
          break
        }
        case 'cordis_inspect_list':
        case 'cordis_inspect_query':
        case 'cordis_inspect_self':
        case 'cordis_define':
        case 'cordis_run':
        case 'cordis_stop':
        case 'cordis_undefine': {
          title = name.startsWith('cordis_inspect') ? t('tool.inspect') : t('tool.cordis')
          if (typeof args.provider === 'string' || typeof args.method === 'string') {
            push(t('label.method'), [args.provider, args.method].filter((value) => typeof value === 'string').join('.'))
          }
          push(t('label.task'), args.title)
          break
        }
        case 'create_goal':
        case 'update_goal':
        case 'get_goal': {
          title = t('tool.goal')
          push(t('label.goal'), args.objective)
          if (typeof args.action === 'string') push(t('label.task'), args.action)
          break
        }
        case 'session_search':
        case 'session_trace':
        case 'session_event_read':
        case 'session_event_search':
        case 'session_event_trace': {
          title = t('tool.session')
          push(t('label.query'), args.query)
          push(t('label.session'), args.session_id)
          break
        }
        case 'schedule_create':
        case 'schedule_update':
        case 'schedule_delete':
        case 'schedule_list': {
          title = t('tool.schedule')
          push(t('label.task'), args.title)
          push(t('label.expression'), args.expression ?? args.time ?? args.after_seconds)
          break
        }
        case 'terminal_open':
        case 'terminal_close':
        case 'terminal_read':
        case 'terminal_list':
        case 'terminal_signal': {
          title = t('tool.terminal')
          push(t('label.terminal'), args.terminal_id ?? args.title)
          break
        }
        case 'team_task_create':
        case 'team_task_get':
        case 'team_task_list':
        case 'team_task_update': {
          title = t('tool.team')
          push(t('label.task'), args.title ?? args.subject)
          break
        }
        case 'lsp': {
          title = t('tool.lsp')
          push(t('label.task'), args.operation ?? args.command)
          break
        }
        default: {
          title = t('tool.other', { name: name === '' ? '?' : name })
          push(t('label.file'), args.file_path ?? args.path)
          push(t('label.command'), args.command)
          push(t('label.query'), args.query)
          push(t('label.url'), args.url)
          push(t('label.task'), args.description, true)
          break
        }
      }

      return { title, target, lines, code }
    }
    //#endregion

    //#region model
    function buildModel(nodes, runningCalls, partial) {
      const nodeList = Array.isArray(nodes) ? nodes : []
      const runningList = Array.isArray(runningCalls) ? runningCalls : []
      const partialNode = partial !== null && typeof partial === 'object' ? partial : null

      const results = new Map()
      for (const node of nodeList) {
        if (node !== null && typeof node === 'object' && node.kind === 'tool-result') results.set(node.callId, node)
      }
      const running = new Map()
      for (const call of runningList) {
        if (call !== null && typeof call === 'object' && call.phase !== 'preparing') running.set(call.callId, call)
      }

      const items = []
      const byKey = new Map()
      const emitted = new Set()
      const push = (item) => {
        if (byKey.has(item.key)) return
        items.push(item)
        byKey.set(item.key, item)
      }
      const pushCall = (callId, name, argsRaw, result, live, turn, step, clock) => {
        if (typeof callId !== 'string' || callId === '' || emitted.has(callId)) return
        emitted.add(callId)
        push({
          key: 'c' + callId,
          kind: 'tool',
          callId,
          name: typeof name === 'string' ? name : '',
          argsRaw: typeof argsRaw === 'string' ? argsRaw : '',
          result,
          running: live,
          turn: typeof turn === 'number' ? turn : null,
          step: typeof step === 'number' ? step : null,
          clock: typeof clock === 'number' ? clock : null,
          startTime: result !== undefined ? (result.callTime ?? result.time ?? null) : live !== undefined ? (live.time ?? null) : null,
          endTime: result !== undefined ? (result.time ?? null) : null,
        })
      }

      for (const node of nodeList) {
        if (node === null || typeof node !== 'object') continue
        if (node.kind === 'user' || node.kind === 'steering' || node.kind === 'context') {
          const blocks = Array.isArray(node.content) ? node.content : []
          push({
            key: 'n' + node.seq,
            kind: node.kind,
            node,
            text: contentText(blocks),
            attachments: attachmentCounts(blocks),
            turn: null,
            step: null,
            clock: node.time,
          })
          continue
        }
        if (node.kind === 'assistant') {
          const blocks = Array.isArray(node.blocks) ? node.blocks : []
          const text = blocks
            .filter((block) => block !== null && typeof block === 'object' && block.kind === 'text' && typeof block.text === 'string')
            .map((block) => block.text)
            .join('\n\n')
            .trim()
          const reasoning = blocks
            .filter((block) => block !== null && typeof block === 'object' && block.kind === 'reasoning' && typeof block.text === 'string')
            .map((block) => block.text)
            .join('\n\n')
            .trim()
          const images = blocks.filter((block) => block !== null && typeof block === 'object' && block.kind === 'image').length
          const calls = blocks.filter((block) => block !== null && typeof block === 'object' && block.kind === 'tool-call')
          const turn = typeof node.turn === 'number' ? node.turn : null
          const step = typeof node.step === 'number' ? node.step : null
          if (text !== '') {
            push({ key: 't' + node.seq, kind: 'reply', node, text, reasoning, turn, step, clock: node.time })
          } else if (reasoning !== '') {
            push({ key: 'r' + node.seq, kind: 'thinking', node, text: reasoning, reasoning, turn, step, clock: node.time })
          } else if (calls.length === 0 && images > 0) {
            push({ key: 'i' + node.seq, kind: 'images', node, images, turn, step, clock: node.time })
          } else if (calls.length === 0) {
            push({ key: 'e' + node.seq, kind: 'empty', node, turn, step, clock: node.time })
          }
          for (const call of calls) {
            const result = results.get(call.callId)
            const live = running.get(call.callId)
            pushCall(
              call.callId,
              call.name,
              call.argsRaw,
              result,
              live,
              turn,
              step,
              result !== undefined ? (result.callTime ?? result.time) : live !== undefined ? live.time : node.time,
            )
          }
          continue
        }
        if (node.kind === 'compaction') {
          push({ key: 'k' + node.seq, kind: 'compaction', node, turn: null, step: null, clock: node.time })
          continue
        }
        if (node.kind === 'tool-result' && !emitted.has(node.callId)) {
          const call = node.call !== null && typeof node.call === 'object' ? node.call : undefined
          pushCall(
            node.callId,
            call === undefined ? '' : call.name,
            call === undefined ? '' : call.argsRaw,
            node,
            undefined,
            null,
            null,
            node.callTime ?? node.time,
          )
        }
      }

      if (partialNode !== null) {
        const blocks = Array.isArray(partialNode.blocks) ? partialNode.blocks : []
        const text = blocks
          .filter((block) => block !== null && typeof block === 'object' && block.kind === 'text' && typeof block.text === 'string')
          .map((block) => block.text)
          .join('\n\n')
          .trim()
        const reasoning = blocks
          .filter((block) => block !== null && typeof block === 'object' && block.kind === 'reasoning' && typeof block.text === 'string')
          .map((block) => block.text)
          .join('\n\n')
          .trim()
        const turn = typeof partialNode.turn === 'number' ? partialNode.turn : null
        const step = typeof partialNode.step === 'number' ? partialNode.step : null
        if (text !== '') push({ key: 'partial:text', kind: 'partial', node: partialNode, text, reasoning, turn, step, clock: null })
        else if (reasoning !== '') push({ key: 'partial:thinking', kind: 'partial', node: partialNode, text: reasoning, reasoning, turn, step, clock: null })
        for (const block of blocks) {
          if (block === null || typeof block !== 'object' || block.kind !== 'tool-call') continue
          const live = running.get(block.callId)
          pushCall(block.callId, block.name, block.argsRaw, results.get(block.callId), live, turn, step, live !== undefined ? live.time : null)
        }
      }

      for (const call of runningList) {
        if (call === null || typeof call !== 'object' || call.phase === 'preparing') continue
        if (emitted.has(call.callId)) continue
        pushCall(call.callId, call.name, call.argsRaw, results.get(call.callId), call, call.turn, call.step, call.time)
      }

      let upcoming = null
      for (let index = items.length - 1; index >= 0; index -= 1) {
        const item = items[index]
        if (typeof item.turn === 'number' && item.turn > 0) upcoming = item.turn
        else if (item.kind === 'user' || item.kind === 'steering' || item.kind === 'context') item.turn = upcoming
      }
      let previous = null
      for (const item of items) {
        if (typeof item.turn === 'number' && item.turn > 0) previous = item.turn
        else if (item.kind === 'tool' || item.kind === 'compaction') item.turn = previous
      }

      return { items, byKey }
    }
    //#endregion

    //#region components
    function Glyph({ size }) {
      const px = typeof size === 'number' ? size : 16
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: px,
          height: px,
          fill: 'none',
          'aria-hidden': 'true',
          className: 'dtr-glyph',
        },
        h('path', { d: 'M6 4v16', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', opacity: 0.55 }),
        h('circle', { cx: 6, cy: 7, r: 1.7, fill: 'currentColor' }),
        h('circle', { cx: 6, cy: 12.5, r: 1.7, fill: 'currentColor' }),
        h('circle', { cx: 6, cy: 18, r: 1.7, fill: 'currentColor' }),
        h('path', {
          d: 'M10.5 6.2h7.2a1.6 1.6 0 0 1 1.6 1.6v5.4a1.6 1.6 0 0 1-1.6 1.6h-4.2L10.8 17v-2.2a1.6 1.6 0 0 1-1.5-1.6V7.8a1.6 1.6 0 0 1 1.2-1.6Z',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M12.4 9.4h4.6M12.4 12.1h3.2',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          opacity: 0.85,
        }),
      )
    }

    function Line({ label, value, mono }) {
      return h(
        'div',
        { className: 'dtr-line' },
        h('span', { className: 'dtr-lineLabel' }, label),
        mono === true
          ? h('code', { className: 'dtr-lineValue dtr-mono' }, value)
          : h('span', { className: 'dtr-lineValue' }, value),
      )
    }

    function TextBlock({ text, kind, detailLabel, t }) {
      const render = (value) => (kind === 'code'
        ? h('pre', { className: 'dtr-pre' }, value)
        : h('div', { className: 'dtr-text' }, value))
      if (text.length <= TEXT_LIMIT) return render(text)
      return h(
        React.Fragment,
        null,
        render(clip(text, TEXT_LIMIT)),
        h(
          'details',
          { className: 'dtr-details' },
          h('summary', null, detailLabel === undefined ? t('detail.fullResult') : detailLabel),
          render(clip(text, FULL_LIMIT)),
          text.length > FULL_LIMIT ? h('p', { className: 'dtr-faint' }, t('detail.truncated')) : null,
        ),
      )
    }

    function EmptyState({ title, body, glyph }) {
      return h(
        'div',
        { className: 'dtr-empty' },
        glyph === true ? h('div', { className: 'dtr-emptyGlyph' }, h(Glyph, { size: 30 })) : null,
        h('div', { className: 'dtr-emptyTitle' }, title),
        h('div', { className: 'dtr-emptyBody' }, body),
      )
    }

    function ResultBody({ node, t }) {
      const text = resultText(node)
      const images = resultImageCount(node)
      const failed = node.isError === true
      const code = node.error !== null && typeof node.error === 'object' ? (node.error.code ?? node.error.name) : undefined
      const exitMatch = /\[exit code: (\d+)\]/.exec(text)
      const exitCode = exitMatch === null ? null : exitMatch[1]
      let statusText
      let statusTone
      if (failed) {
        statusText = typeof code === 'string' && code !== '' ? t('status.errorCode', { code }) : t('status.error')
        statusTone = 'error'
      } else if (exitCode !== null && exitCode !== '0') {
        statusText = t('status.exit', { code: exitCode })
        statusTone = 'warn'
      } else if (exitCode !== null) {
        statusText = t('status.ok') + ' · ' + t('status.exit', { code: exitCode })
        statusTone = 'ok'
      } else {
        statusText = t('status.ok')
        statusTone = 'ok'
      }
      const parts = [
        h(
          'div',
          { key: 'head', className: 'dtr-resultHead' },
          h('span', { className: 'dtr-status dtr-status-' + statusTone }, statusText),
          images > 0 ? h('span', { className: 'dtr-faint' }, t('meta.images', { count: images })) : null,
          text !== '' ? h('span', { className: 'dtr-faint' }, t('meta.lines', { count: countLines(text) })) : null,
        ),
      ]
      if (text !== '') {
        parts.push(h(TextBlock, { key: 'text', text, kind: 'code', detailLabel: t('detail.fullResult'), t }))
      } else if (images === 0) {
        parts.push(h('p', { key: 'none', className: 'dtr-faint' }, t('meta.noOutput')))
      }
      return h('div', { className: 'dtr-result' }, parts)
    }

    function SubCalls({ subCalls, t }) {
      const rows = subCalls.slice(0, 12).map((sub, index) => {
        if (sub === null || typeof sub !== 'object') return null
        const settled = typeof sub.kind === 'string'
        const name = settled ? (sub.call !== null && typeof sub.call === 'object' ? sub.call.name : '') : sub.name
        const argsRaw = settled ? (sub.call !== null && typeof sub.call === 'object' ? sub.call.argsRaw : '') : sub.argsRaw
        const hasName = typeof name === 'string' && name !== ''
        const info = hasName ? toolDetails(name, argsRaw, t) : undefined
        const failed = settled && sub.isError === true
        const text = info === undefined || !hasName
          ? (settled ? t('record.toolResult') : t('record.tool'))
          : info.target === '' ? info.title : info.title + ' · ' + info.target
        return h(
          'div',
          { key: 'sub' + index, className: 'dtr-sub' },
          h('span', { className: 'dtr-subMark', 'aria-hidden': 'true' }, '└'),
          h('span', null, text),
          h('span', { className: failed ? 'dtr-status dtr-status-error' : 'dtr-status dtr-status-warn' },
            failed ? t('status.error') : settled ? t('status.ok') : t('status.running')),
        )
      })
      return h(
        'div',
        { className: 'dtr-subs' },
        h('div', { className: 'dtr-subsTitle' }, t('record.subCall')),
        rows,
      )
    }

    function kindLabel(item, t) {
      switch (item.kind) {
        case 'tool': return t('record.tool')
        case 'reply': return t('record.reply')
        case 'thinking': return t('record.thinking')
        case 'user': return t('record.you')
        case 'steering': return t('record.steering')
        case 'context': return t('record.context')
        case 'compaction': return t('record.compaction')
        case 'partial': return t('record.streaming')
        default: return t('record.reply')
      }
    }

    function kindBadge(item, t) {
      switch (item.kind) {
        case 'tool': return t('badge.tool')
        case 'reply': return t('badge.reply')
        case 'thinking': return t('badge.thinking')
        case 'user': return t('badge.user')
        case 'steering': return t('badge.steering')
        case 'context': return t('badge.context')
        case 'compaction': return t('badge.compaction')
        case 'partial': return t('badge.partial')
        default: return t('badge.reply')
      }
    }

    function contextChanges(node, t) {
      const blocks = node !== null && typeof node === 'object' && Array.isArray(node.content) ? node.content : []
      const added = []
      const removed = []
      let others = 0
      for (const block of blocks) {
        if (block === null || typeof block !== 'object') continue
        if (block.type === 'tool-addition') added.push(block.toolName)
        else if (block.type === 'tool-removal') removed.push(block.toolName)
        else others += 1
      }
      if (others > 0 || (added.length === 0 && removed.length === 0)) return undefined
      const separator = t('list.separator')
      const lines = []
      if (added.length > 0) lines.push(t('context.toolsAdded', { names: added.join(separator) }))
      if (removed.length > 0) lines.push(t('context.toolsRemoved', { names: removed.join(separator) }))
      return lines
    }

    function itemTitle(item, t) {
      switch (item.kind) {
        case 'tool': {
          const info = toolDetails(item.name, item.argsRaw, t)
          return info.target === '' ? info.title : info.title + ' · ' + info.target
        }
        case 'reply':
        case 'thinking':
          return oneLine(item.text, 120) || t('record.empty')
        case 'partial':
          return t('record.streaming')
        case 'user':
        case 'steering': {
          const text = oneLine(item.text, 120)
          if (text !== '') return text
          const bits = []
          if (item.attachments !== undefined) {
            if (item.attachments.images > 0) bits.push(t('meta.images', { count: item.attachments.images }))
            if (item.attachments.files > 0) bits.push(t('meta.files', { count: item.attachments.files }))
          }
          return bits.length > 0 ? bits.join(' · ') : t('record.empty')
        }
        case 'context': {
          const changes = contextChanges(item.node, t)
          if (changes !== undefined) return changes.join(' / ')
          return oneLine(item.text, 120) || t('record.context')
        }
        case 'compaction': return t('record.compactedRow')
        case 'images': return t('meta.images', { count: item.images })
        default: return t('record.empty')
      }
    }

    function itemStatusInfo(item, t) {
      if (item.kind !== 'tool') return { text: '', tone: 'ok' }
      if (item.result !== undefined) {
        if (item.result.isError === true) {
          const code = item.result.error !== null && typeof item.result.error === 'object'
            ? (item.result.error.code ?? item.result.error.name)
            : undefined
          return {
            text: typeof code === 'string' && code !== '' ? t('status.errorCode', { code }) : t('status.error'),
            tone: 'error',
          }
        }
        const text = resultText(item.result)
        const exit = /\[exit code: (\d+)\]/.exec(text)
        if (exit !== null) {
          return exit[1] === '0'
            ? { text: t('status.ok') + ' · ' + t('status.exit', { code: exit[1] }), tone: 'ok' }
            : { text: t('status.exit', { code: exit[1] }), tone: 'warn' }
        }
        return { text: t('status.ok'), tone: 'ok' }
      }
      if (item.running !== undefined) return { text: t('status.running'), tone: 'warn' }
      return { text: '', tone: 'ok' }
    }

    function itemStatus(item, t) {
      return itemStatusInfo(item, t).text
    }

    function itemMetaParts(item, t) {
      const status = itemStatusInfo(item, t)
      const clock = formatClock(item.clock)
      let duration = ''
      if (item.kind === 'tool' && item.startTime !== null && item.endTime !== null) {
        const seconds = formatSeconds((item.endTime - item.startTime) / 1000)
        if (seconds !== '') duration = t('meta.duration', { seconds })
      }
      return { status, clock, duration }
    }

    function detailMetaLine(item, t) {
      const parts = []
      if (typeof item.turn === 'number' && item.turn > 0) parts.push(t('section.turn', { turn: item.turn }))
      if (typeof item.step === 'number' && item.step > 0) parts.push(t('section.step', { step: item.step }))
      const clock = formatClock(item.clock)
      if (clock !== '') parts.push(clock)
      if (item.kind === 'tool') {
        const status = itemStatus(item, t)
        if (status !== '') parts.push(status)
        if (item.startTime !== null && item.endTime !== null) {
          const seconds = formatSeconds((item.endTime - item.startTime) / 1000)
          if (seconds !== '') parts.push(t('meta.duration', { seconds }))
        }
      }
      if ((item.kind === 'reply' || item.kind === 'thinking') && item.node !== null && typeof item.node === 'object') {
        const node = item.node
        const start = node.timing !== null && typeof node.timing === 'object' ? finiteTime(node.timing.stepStartTime) : null
        const end = finiteTime(node.time)
        if (start !== null && end !== null && end >= start) {
          const seconds = formatSeconds((end - start) / 1000)
          if (seconds !== '') parts.push(t('meta.duration', { seconds }))
        }
        const usage = node.usage
        const output = usage !== null && typeof usage === 'object' ? usage.outputTokens : undefined
        if (typeof output === 'number' && output > 0) parts.push(t('meta.outputTokens', { count: output }))
      }
      return parts.join(' · ')
    }

    function Row({ item, active, onSelect, t, displayStep }) {
      const ref = React.useRef(null)
      const [visible, setVisible] = React.useState(false)
      React.useEffect(() => {
        const element = ref.current
        if (element === null) return undefined
        if (typeof IntersectionObserver !== 'function') {
          setVisible(true)
          return undefined
        }
        const observer = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting === true) {
              setVisible(true)
              observer.disconnect()
              break
            }
          }
        }, { rootMargin: '160px' })
        observer.observe(element)
        return () => observer.disconnect()
      }, [])
      const rawTitle = itemTitle(item, t)
      const prose = item.kind === 'reply' || item.kind === 'thinking'
      const translation = useTranslation(rawTitle, prose && visible)
      let title = rawTitle
      if (prose === true && needsTranslation(rawTitle) === true) {
        title = translation.status === 'ok'
          ? translation.value
          : translation.status === 'pending' && visible === true ? t('translate.pending') : t('translate.english')
      }
      const meta = itemMetaParts(item, t)
      return h(
        'button',
        {
          ref,
          type: 'button',
          className: active === true ? 'dtr-row dtr-rowActive' : 'dtr-row',
          'aria-current': active === true ? 'true' : undefined,
          onClick: () => onSelect(item.key),
        },
        h(
          'span',
          {
            className: 'dtr-rowStep',
            title: typeof displayStep === 'number' ? t('section.step', { step: displayStep }) : undefined,
          },
          typeof displayStep === 'number' ? String(displayStep) : '',
        ),
        h('span', { className: 'dtr-rowKind dtr-kind-' + item.kind }, kindBadge(item, t)),
        h(
          'span',
          { className: 'dtr-rowMain' },
          h('span', { className: 'dtr-rowTitle' }, title),
          h(
            'span',
            { className: 'dtr-rowMeta' },
            meta.status.text !== ''
              ? h('span', { key: 'status', className: 'dtr-status dtr-status-' + meta.status.tone }, meta.status.text)
              : null,
            meta.clock !== '' ? h('span', { key: 'clock', className: 'dtr-rowMetaPart' }, meta.clock) : null,
            meta.duration !== '' ? h('span', { key: 'duration', className: 'dtr-rowMetaPart' }, meta.duration) : null,
          ),
        ),
      )
    }

    function Section({ title, children }) {
      return h('section', { className: 'dtr-section' }, h('h4', { className: 'dtr-sectionTitle' }, title), children)
    }

    function TranslatedBlock({ text, className, t }) {
      const translation = useTranslation(text, needsTranslation(text))
      const [original, setOriginal] = React.useState(false)
      if (needsTranslation(text) !== true) return h('div', { className }, text)
      const translated = translation.status === 'ok' ? translation.value : null
      const failed = translation.status === 'error'
      const body = original ? text : translated !== null ? translated : failed ? text : null
      return h(
        React.Fragment,
        null,
        translated !== null
          ? h(
            'div',
            { className: 'dtr-translateBar' },
            h('span', { className: 'dtr-translateTag' }, t('translate.auto')),
            h(
              'button',
              {
                type: 'button',
                className: 'dtr-linkButton',
                onClick: () => setOriginal((current) => !current),
              },
              original ? t('translate.showTranslation') : t('translate.showOriginal'),
            ),
          )
          : null,
        body !== null
          ? h('div', { className }, body)
          : h('p', { className: 'dtr-faint' }, t('translate.pending')),
        failed ? h('p', { className: 'dtr-faint' }, t('translate.failed')) : null,
      )
    }

    function TranslatedLine({ label, value, t }) {
      const translation = useTranslation(value, true)
      const text = needsTranslation(value) !== true
        ? value
        : translation.status === 'ok'
          ? translation.value
          : translation.status === 'error' ? value : '…'
      return h(Line, { label, value: text, mono: false })
    }

    function ToolDetail({ item, t }) {
      const info = toolDetails(item.name, item.argsRaw, t)
      const sections = []
      const params = info.lines.map((line, index) => (line.translate === true
        ? h(TranslatedLine, { key: 'p' + index, label: line.label, value: line.value, t })
        : h(Line, { key: 'p' + index, label: line.label, value: line.value, mono: true })))
      if (info.code !== '') params.push(h('pre', { key: 'code', className: 'dtr-pre' }, info.code))
      if (params.length > 0) sections.push(h(Section, { key: 'params', title: t('detail.params') }, params))
      const raw = formattedJson(item.argsRaw)
      if (raw !== '') {
        sections.push(
          h(
            'details',
            { key: 'raw', className: 'dtr-details' },
            h('summary', null, t('detail.raw')),
            h('pre', { className: 'dtr-pre' }, clip(raw, FULL_LIMIT)),
          ),
        )
      }
      if (item.result !== undefined) {
        sections.push(h(Section, { key: 'result', title: t('detail.result') }, h(ResultBody, { node: item.result, t })))
      } else if (item.running !== undefined) {
        sections.push(h(Section, { key: 'result', title: t('detail.result') }, h('p', { className: 'dtr-faint' }, t('status.running'))))
      }
      const subCalls = item.result !== undefined
        ? item.result.subCalls
        : item.running !== undefined ? item.running.subCalls : undefined
      if (Array.isArray(subCalls) && subCalls.length > 0) sections.push(h(SubCalls, { key: 'subs', subCalls, t }))
      return sections
    }

    function textSections(item, t) {
      const sections = []
      const translatable = item.kind === 'reply' || item.kind === 'thinking'
      if (typeof item.text === 'string' && item.text !== '') {
        sections.push(h(
          Section,
          { key: 'content', title: t('detail.content') },
          translatable
            ? h(TranslatedBlock, { text: item.text, className: 'dtr-text', t })
            : h('div', { className: 'dtr-text' }, item.text),
        ))
      }
      if (item.kind === 'reply' && typeof item.reasoning === 'string' && item.reasoning !== '') {
        sections.push(h(
          Section,
          { key: 'thinking', title: t('record.thinking') },
          h(TranslatedBlock, { text: item.reasoning, className: 'dtr-text', t }),
        ))
      }
      if (item.node !== null && typeof item.node === 'object' && item.node.interrupted === true) {
        sections.push(h('p', { key: 'interrupted', className: 'dtr-faint' }, t('record.interrupted')))
      }
      if (sections.length === 0) sections.push(h('p', { key: 'none', className: 'dtr-faint' }, t('record.empty')))
      return sections
    }

    function userSections(item, t) {
      const sections = textSections(item, t)
      const bits = []
      if (item.attachments !== undefined) {
        if (item.attachments.images > 0) bits.push(t('meta.images', { count: item.attachments.images }))
        if (item.attachments.files > 0) bits.push(t('meta.files', { count: item.attachments.files }))
      }
      if (bits.length > 0) sections.push(h('p', { key: 'attachments', className: 'dtr-faint' }, bits.join(' · ')))
      return sections
    }

    function contextSections(item, t) {
      const sections = []
      const changes = contextChanges(item.node, t)
      if (changes !== undefined) {
        sections.push(h(Section, { key: 'changes', title: t('record.context') }, h('div', { className: 'dtr-text' }, changes.join('\n'))))
      }
      if (typeof item.text === 'string' && item.text !== '') {
        sections.push(h(Section, { key: 'content', title: t('detail.content') }, h('div', { className: 'dtr-text' }, item.text)))
      }
      if (sections.length === 0) sections.push(h('p', { key: 'none', className: 'dtr-faint' }, t('record.empty')))
      return sections
    }

    function DetailPane({ item, onClose, t }) {
      const present = item !== null && item !== undefined
      const rawTitle = present ? itemTitle(item, t) : ''
      const prose = present && (item.kind === 'reply' || item.kind === 'thinking')
      const titleTranslation = useTranslation(rawTitle, prose)
      if (!present) return null
      const title = prose && needsTranslation(rawTitle)
        ? titleTranslation.status === 'ok'
          ? titleTranslation.value
          : titleTranslation.status === 'error' ? t('translate.english') : t('translate.pending')
        : rawTitle
      let sections
      switch (item.kind) {
        case 'tool': sections = ToolDetail({ item, t }); break
        case 'context': sections = contextSections(item, t); break
        case 'user':
        case 'steering': sections = userSections(item, t); break
        case 'compaction':
          sections = [h('p', { key: 'body', className: 'dtr-text' }, t('compaction.body'))]
          break
        case 'images':
          sections = [h('p', { key: 'images', className: 'dtr-faint' }, t('meta.images', { count: item.images }))]
          break
        case 'empty':
          sections = [h('p', { key: 'empty', className: 'dtr-faint' }, t('record.empty'))]
          break
        default: sections = textSections(item, t)
      }
      return h(
        'div',
        { className: 'dtr-detail' },
        h(
          'div',
          { className: 'dtr-detailHead' },
          h(
            'div',
            { className: 'dtr-detailHeadMain' },
            h('div', { className: 'dtr-detailKind dtr-kind-' + item.kind }, kindLabel(item, t)),
            h('div', { className: 'dtr-detailTitle' }, title),
            h('div', { className: 'dtr-detailMeta' }, detailMetaLine(item, t)),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dtr-detailClose',
              title: t('detail.close'),
              'aria-label': t('detail.close'),
              onClick: onClose,
            },
            h(
              'svg',
              { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', 'aria-hidden': 'true' },
              h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
            ),
          ),
        ),
        sections,
      )
    }

    function renderRows(items, activeKey, onSelect, t) {
      const out = []
      let currentTurn = null
      let currentStep = null
      for (const item of items) {
        if (typeof item.turn === 'number' && item.turn > 0 && item.turn !== currentTurn) {
          currentTurn = item.turn
          currentStep = null
          out.push(h('div', { key: 'turn' + item.turn, className: 'dtr-turn' }, t('section.turn', { turn: item.turn })))
        }
        let displayStep = null
        if (typeof item.step === 'number' && item.step > 0 && item.step !== currentStep) {
          currentStep = item.step
          displayStep = item.step
        }
        out.push(h(Row, { key: item.key, item, active: item.key === activeKey, onSelect, t, displayStep }))
      }
      return out
    }

    function ReaderView({ useTrajectory, useSession, loadOlder, t }) {
      if (typeof useTrajectory !== 'function') {
        return h(
          'div',
          { className: 'dtr-root', 'data-conversation-composer-overlay': '' },
          h(EmptyState, { title: t('state.noTrajectory.title'), body: t('state.noTrajectory.body'), glyph: true }),
        )
      }
      const nodes = useTrajectory((snapshot) => snapshot.eventNodes)
      const runningCalls = useTrajectory((snapshot) => snapshot.runningCalls)
      const partial = useTrajectory((snapshot) => snapshot.partial)
      const hasMore = useSession((snapshot) => snapshot.hasMore)
      const loadingOlder = useSession((snapshot) => snapshot.loadingOlder)
      const openState = useSession((snapshot) => snapshot.openState)
      const openError = useSession((snapshot) => snapshot.openError)

      const [renderLimit, setRenderLimit] = React.useState(RENDER_PAGE)
      const [selectedKey, setSelectedKey] = React.useState(null)
      const [pinned, setPinned] = React.useState(true)
      const listRef = React.useRef(null)
      const detailRef = React.useRef(null)

      const model = React.useMemo(
        () => buildModel(nodes, runningCalls, partial),
        [nodes, runningCalls, partial],
      )
      const total = model.items.length
      const start = Math.max(0, total - renderLimit)
      const hidden = start
      const lastItem = total > 0 ? model.items[total - 1] : undefined
      const activeItem = selectedKey !== null ? model.byKey.get(selectedKey) : undefined
      const detailOpen = activeItem !== undefined
      const activeKey = detailOpen ? selectedKey : null
      const live = (partial !== null && partial !== undefined)
        || (Array.isArray(runningCalls) ? runningCalls : []).some(
          (call) => call !== null && typeof call === 'object' && call.phase !== 'preparing',
        )
      const tailKey = lastItem === undefined ? '' : lastItem.key

      React.useEffect(() => {
        const element = listRef.current
        if (element === null || !pinned) return
        element.scrollTop = element.scrollHeight
      }, [tailKey, total, renderLimit, pinned])

      React.useEffect(() => {
        const element = detailRef.current
        if (element !== null) element.scrollTop = 0
      }, [activeKey])

      const onScroll = () => {
        const element = listRef.current
        if (element === null) return
        const atBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 64
        setPinned((current) => (current === atBottom ? current : atBottom))
      }

      const requestOlder = () => {
        if (typeof loadOlder !== 'function') return
        Promise.resolve(loadOlder()).catch((error) => {
          console.error('[trajectory-reader] loading earlier records failed:', error)
        })
      }

      const toLatest = () => {
        setPinned(true)
        const element = listRef.current
        if (element !== null) element.scrollTop = element.scrollHeight
      }

      const selectRow = (key) => {
        if (selectedKey === key) {
          setSelectedKey(null)
          return
        }
        setSelectedKey(key)
        if (lastItem !== undefined && key !== lastItem.key) setPinned(false)
      }

      const closeDetail = () => setSelectedKey(null)

      const actions = []
      if (hasMore) {
        actions.push(
          h(
            'button',
            {
              key: 'older',
              type: 'button',
              className: 'dtr-button',
              disabled: loadingOlder,
              onClick: requestOlder,
            },
            loadingOlder ? t('action.loadingOlder') : t('action.loadOlder'),
          ),
        )
      }
      if (hidden > 0) {
        actions.push(
          h(
            'button',
            {
              key: 'earlier',
              type: 'button',
              className: 'dtr-button',
              onClick: () => setRenderLimit((current) => current + RENDER_PAGE),
            },
            t('action.showEarlier', { count: Math.min(hidden, RENDER_PAGE) }),
          ),
        )
      }
      if (!pinned) {
        actions.push(
          h('button', { key: 'latest', type: 'button', className: 'dtr-button', onClick: toLatest }, t('action.toLatest')),
        )
      }
      if (total > 0) {
        actions.push(h('span', { key: 'count', className: 'dtr-count' }, t('count.records', { count: total })))
      }

      const head = h(
        'div',
        { className: 'dtr-head' },
        h(
          'div',
          { className: 'dtr-headInner' },
          h(Glyph, { size: 16 }),
          h('span', { className: 'dtr-panelTitle' }, t('view.title')),
          live
            ? h(
              'span',
              { className: 'dtr-live' },
              h('span', { className: 'dtr-liveDot', 'aria-hidden': 'true' }),
              t('state.live'),
            )
            : null,
          actions.length > 0 ? h('div', { className: 'dtr-actions' }, actions) : null,
        ),
      )

      let content
      let empty = false
      if (openState === 'loading' && total === 0) {
        content = h(EmptyState, { title: t('state.loading'), body: '', glyph: true })
        empty = true
      } else if (openState === 'error' && openError !== null && typeof openError === 'object') {
        content = h(EmptyState, {
          title: t('state.error.title'),
          body: t('state.error.body', { message: openError.message, code: openError.code }),
          glyph: true,
        })
        empty = true
      } else if (total === 0) {
        content = h(EmptyState, { title: t('state.empty.title'), body: t('state.empty.body'), glyph: true })
        empty = true
      }

      if (empty) {
        return h(
          'div',
          { className: 'dtr-root', 'data-conversation-composer-overlay': '' },
          head,
          h('div', { className: 'dtr-emptyWrap' }, content),
        )
      }

      return h(
        'div',
        { className: 'dtr-root', 'data-conversation-composer-overlay': '' },
        head,
        h(
          'div',
          { className: detailOpen ? 'dtr-body dtr-bodySplit' : 'dtr-body' },
          h(
            'div',
            { className: 'dtr-left', ref: listRef, onScroll, 'aria-label': t('view.title') },
            renderRows(model.items.slice(start), activeKey, selectRow, t),
          ),
          detailOpen
            ? h(
              'div',
              { className: 'dtr-right', ref: detailRef },
              h('div', { className: 'dtr-rightInner' }, h(DetailPane, { item: activeItem, onClose: closeDetail, t })),
            )
            : null,
        ),
      )
    }

    //#endregion

    //#region plugin body
    const inject = ['slots', 'locale', 'sessions']

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'trajectory-reader: dictionaries')

      const t = ctx.locale.bind(NS)

      ctx.effect(() => {
        if (typeof document === 'undefined') return () => {}
        const tag = document.createElement('style')
        tag.setAttribute('data-dsh-trajectory-reader', '')
        tag.textContent = CSS
        document.head.appendChild(tag)
        return () => {
          tag.remove()
        }
      }, 'trajectory-reader: styles')

      ctx.slots.inject('conversation.view', () => ctx.slots.register({
        name: 'conversation.view',
        id: VIEW_ID,
        order: 20,
        locale: NS,
        label: () => t('view.label'),
        inject: (sessionId) => ({
          loadOlder: () => {
            const binding = ctx.sessions.binding(sessionId)
            if (binding === undefined) return Promise.resolve()
            return binding.session.loadOlder()
          },
        }),
      }, ReaderView))
    }
    //#endregion

    return { inject, apply }
  },
})
