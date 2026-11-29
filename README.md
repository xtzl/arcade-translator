# 电玩城翻译 · Arcade Translate

面向**电玩城 / 家庭娱乐中心（FEC）**行业的中英翻译工作台。给对接海外客户的业务、客服、外贸同事用。

不是通用翻译器 —— 它认识「彩票机是 redemption machine 不是 lottery machine」「闸机是 turnstile 不是 gate machine」「交货期是 lead time 不是 delivery time」这些行业里天天踩的坑。

🔗 **在线使用：<https://xtzl.github.io/arcade-translator/>**（手机浏览器也能打开，底部切换功能页）

![分类](https://img.shields.io/badge/术语库-232条-00a98f) ![方向](https://img.shields.io/badge/中英-自动识别方向-6c5ce7) ![部署](https://img.shields.io/badge/纯静态-GitHub%20Pages-14171f)

---

## 它能做什么

**1. 左边打字，右边直接出译文**

只做中英双向，不让你选语言。左边贴中文就翻成英文，贴英文就翻成中文 —— 靠字符构成自动判断方向。默认开着自动翻译：粘贴完停一下，右边自己就出结果；也可以关掉自动翻译，手动点按钮。

方向判断错的情况（比如全是型号、缩写），点一下顶部的方向徽章就锁定成你要的方向，再点一下恢复自动。

输入原文时还会自动识别命中的行业术语，在译文下方列出标准译法对照。勾选「输出附术语表」后，复制出来的内容会自动带上这份对照表 —— 客户看到设备名有中英对照，沟通成本立刻降下来。

**2. 232 条行业术语库**

分八类，可中英双向搜索，每条都带「为什么这么翻」的备注：

| 分类 | 覆盖内容 | 典型词条 |
|---|---|---|
| 模拟机 / 街机 | 赛车、射击、音乐、娃娃机、推币机、VR | 娃娃机 = claw machine（不是 doll machine） |
| 彩票机 / 兑奖 | 出票、数票、兑奖、奖票耗材 | 彩票机 = redemption machine（不是 lottery machine） |
| 游乐设备 | 淘气堡、蹦床、滑梯、旋转木马、碰碰车 | 淘气堡 = indoor soft playground（不是 naughty castle） |
| 闸机 / 门票打印 | 三辊闸、翼闸、摆闸、手环、自助售票 | 翼闸 = flap barrier，验票 = ticket validation |
| 支付 / 会员系统 | POS、储值卡、投币器、对账、接口对接 | 收银系统 = POS system |
| 场地运营 | 客流、客单价、回本周期、开机率 | 客单价 = average spend per guest |
| 售后 / 配件 | 保修、备件、安装调试、主板、固件 | 安装调试 = installation and commissioning |
| 外贸 / 物流 | 报价、交期、订金、拼箱、清关、CE | 交货期 = lead time（不是 delivery time） |

**3. 10 套客服话术模板**

报价、交期延迟致歉、安装排期、故障排查、备件寄送、投诉安抚、展会邀约、尾款催收、出货通知、首次开发、议价回应 —— 每套都是中英双语的完整邮件，`[方括号]` 里替换成实际信息就能发。

**4. 现场能用的细节**

- 方向自动判断，判错了点顶部徽章锁定，再点恢复自动
- 译文可朗读（给现场的外国客户听）
- 一键复制，复制时自动附术语表
- 术语库点一下就能复制「中文 / English」
- 手机浏览器打开也能用，底部导航切换

---

## 翻译引擎怎么选

工具内置三条链路，默认自动降级：

| 引擎 | 说明 | 建议 |
|---|---|---|
| **自定义模型** | OpenAI 兼容接口，会把行业术语表注入 prompt | **推荐**。质量最好，术语最稳 |
| **浏览器本地** | Chrome 138+ / Edge 138+ 内置 Translator API，首次下载模型后可离线 | 不想配 Key 就用这个 |
| **公共免费接口** | MyMemory + 备用通道，按 IP 计每日额度 | 只当救急，办公室共用网络容易耗尽 |

### 配一个自己的 Key（推荐，几分钟搞定）

打开页面 → 左下角「设置」→ 选服务商（会自动填好接口地址和模型名）→ 粘贴 API Key → 保存 → 点「测试连接」。

预置了这几家，都是国内可直连的：

- **DeepSeek** — 最便宜，`deepseek-chat`
- **Kimi / Moonshot** — `moonshot-v1-8k`
- **智谱 GLM-4-Flash** — 有免费额度
- **通义千问** — 阿里云百炼
- **OpenAI** — 需要能访问

Key 只存在你自己浏览器的 localStorage 里，不上传、不写进代码、不进仓库。换台电脑要重新填一次。

---

## 部署状态与更新

已部署：<https://xtzl.github.io/arcade-translator/>
仓库：[`xtzl/arcade-translator`](https://github.com/xtzl/arcade-translator)，Pages 从 `main` 分支根目录发布。

**改完内容怎么上线**，三种方式挑一种：

1. **网页直接改**（最省事）：在仓库里点开 `assets/js/terms.js` → 右上角铅笔图标 → 改完点 `Commit changes`，等一分钟自动生效。
2. **本地 clone 后改**：`git clone https://github.com/xtzl/arcade-translator.git`，改完 `git add . && git commit -m "更新术语" && git push`。
3. **完全不碰代码**：页面里「设置 → 我的补充术语」直接加，存在本机浏览器；想同步给同事就点「导出全部」，把 TSV 发给对方导入。

### 从零复刻一份

这个项目是纯静态的，没有构建步骤，不需要后端。

```bash
git init
git add .
git commit -m "feat: 电玩城行业翻译工具"
git branch -M main
git remote add origin https://github.com/<你的用户名>/arcade-translator.git
git push -u origin main
```

然后仓库 **Settings** → **Pages** → Source 选 **Deploy from a branch**，Branch 选 `main`，目录 `/ (root)`，保存。约一分钟后可访问 `https://<用户名>.github.io/arcade-translator/`。

### 本地打开

因为用了 `fetch`，建议起个本地服务而不是双击 html：

```bash
python -m http.server 8777
# 然后访问 http://127.0.0.1:8777
```

---

## 改术语库 / 加话术

**加术语**：直接编辑 `assets/js/terms.js`，往 `window.GLOSSARY` 里加一条：

```js
{ zh: '礼品机', en: 'prize machine', cat: 'sim', note: '抓礼品/掉礼品类，统称 merchandiser 亦可' }
```

`cat` 取值：`sim` `redemption` `ride` `gate` `pos` `ops` `service` `trade`。
`note` 写「为什么这么翻」或「容易翻错的地方」，前面带 ⚠️ 的会在界面上高亮成黄色提醒。

**不想动代码**：页面里「设置 → 我的补充术语」可以直接加，存在本机浏览器。要带走就点「导出全部」，得到 TSV，Excel 能打开。

**加话术**：编辑 `assets/js/phrases.js`，结构是 `{ id, title, scene, tags, zh, en }`，`zh` / `en` 里保留换行即可。

---

## 项目结构

```
arcade-translator/
├── index.html              页面骨架
├── assets/
│   ├── css/style.css       全部样式
│   └── js/
│       ├── terms.js        术语库（232 条，八分类）
│       ├── phrases.js      话术模板（10 套双语）
│       ├── engines.js      三条翻译链路 + 术语匹配
│       └── app.js          界面逻辑
└── README.md
```

没有框架、没有依赖、没有构建。改完刷新就生效。

---

## 一点说明

术语是按欧美、中东、东南亚客户的常用说法整理的，不同市场有差异（比如英国客户更常说 turnstile、crane machine）。遇到客户有固定叫法，加到「我的补充术语」里，之后翻译会自动采用。

涉及博彩类设备（老虎机、出奖率）的表述，不同国家法规差别很大，对外报价和宣传前请先确认当地合规要求。
