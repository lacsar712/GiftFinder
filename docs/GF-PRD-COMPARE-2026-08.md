# GiftFinder Product Requirements Document

## 模块：Questionnaire Comparison Tray & Session Insight

| 字段 | 值 |
| :--- | :--- |
| 文档编号 | GF-PRD-COMPARE-2026-08 |
| 版本 | v0.9-draft（评测用完整稿） |
| 状态 | Approved for incremental delivery |
| 适用仓库 | GiftFinder（GSB0731） |
| 内部代号 | QCT（Questionnaire Comparison Tray） |
| 中文名 | 礼物对比托盘 |

> **读者注意**：本文前后中段均含必须遵守的条款。实现 Agent 须通读全文；后续轮次会按「章节编号」抽查，不得只读摘要。

---

## 第 0 章 术语表与全局不变量

0.1 产品中文名：礼物对比托盘（Comparison Tray）  
0.2 内部代号：QCT  
0.3 路由规范：

- 结果页（已有）：`/questions/result/...`（保持现有路径模式，勿破坏问卷步进）
- 对比页（新建）：必须精确为 `/questions/compare`
- 会话洞察页（后续里程碑）：必须精确为 `/questions/compare/insight`

0.4 本地持久化键（不可更改、不可加前后缀）：

- 对比托盘：`giftfinder:qct:tray:v1`
- 问卷会话快照：`giftfinder:qct:session:v1`
- 用户偏好（排序/密度）：`giftfinder:qct:prefs:v1`

0.5 Redux slice 建议挂载名：`state.qct`

0.6 Action type 字符串必须逐字使用（禁止缩写、禁止改大小写）：

- `qct/tray/ADD`
- `qct/tray/REMOVE`
- `qct/tray/CLEAR`
- `qct/tray/HYDRATE`
- `qct/session/SAVE`
- `qct/session/CLEAR`
- `qct/prefs/SET_SORT`
- `qct/prefs/SET_DENSITY`

0.7 金额展示全局规则：一律美元符号 + 两位小数，例如 `$12.50`；禁止裸数字 `12.5` 或 `$12.5`。

0.8 **技术栈约束**：禁止新增任何第三方 npm / yarn 依赖；只允许使用仓库已有 React、Redux、react-redux、react-router-dom、@mui/material、@mui/icons-material、axios。

0.9 **架构约束**：UI 展示组件与业务逻辑（reducer、action creators、localStorage adapter、纯函数选择器/计算）必须分文件存放。禁止在 `Result.js` 内直接写 localStorage I/O 或 reducer。

0.10 **代码风格约束**：本模块新增的每一个导出函数（含 adapter、selector、action creator）必须有 JSDoc，至少包含 `@param` 与 `@returns`。

0.11 **非代码交付约束**：每一轮实现结束后，回复末尾必须用 Markdown 表格输出三列：`文件路径 | 新增或修改 | 一句话职责说明`。

0.12 **业务容量**：托盘最多 4 条；以 `listingId` 去重；第 5 条拒绝写入并展示可见错误。

0.13 错误码（UI 文案可本地化，但建议在元素上带 `data-error-code`）：

| 码 | 含义 |
| :--- | :--- |
| QCT_E001 | 重复 listingId |
| QCT_E002 | 托盘已满（>=4） |
| QCT_E003 | 未登录无法写入心愿单 |
| QCT_E004 | 目标心愿单不存在 |
| QCT_E005 | session 快照缺失 |
| QCT_E006 | 价格字段无法解析为 number |

---

## 第 1 章 背景与问题陈述

### 1.1 现状

GiftFinder 提供两套发现路径：

- **(A)** 首页分类/预算筛选 + `ProductCard` 加入心愿单；
- **(B)** `/questions` 三问（预算、对象、分类）后到 Result 拉取 Etsy 列表。

用户访谈（内部 n=18，2026-Q2）显示：路径 B 的结果页「只能看不能挑」，用户需要离开结果页才能收藏，对比心智断裂。平均每人会在结果页犹豫 40–90 秒，却只有 <12% 发生心愿单写入。

### 1.2 目标

在不破坏现有问卷 Redux（`state.questions`：budget / person / category）与心愿单 API 的前提下，增加「先对比、后决定」的轻量托盘，并把一次问卷作答沉淀为可回顾的 session 快照，供洞察页使用。

### 1.3 非目标（Out of Scope）

- 不做服务端新表（本阶段纯前端持久化）
- 不替换 Etsy 请求代理方案
- 不重做账户体系 / Google OAuth / CometChat
- 不引入 TypeScript
- 不修改 Docker 基础镜像与 compose 端口约定（731）

### 1.4 成功指标（以实现期可验证 UI 为准）

- 结果页可把商品加入托盘并看到计数
- 刷新后托盘仍在（localStorage）
- 对比页可移除 / 清空 / 排序
- 登录用户可从托盘写入已有心愿单
- 洞察页能基于 session + tray 算出摘要数字

---

## 第 2 章 用户故事（按优先级）

| ID | 优先级 | 故事 |
| :--- | :--- | :--- |
| US-01 | P0 | 作为问卷用户，我想在结果卡片上点击「加入对比」，以便稍后并排查看。 |
| US-02 | P0 | 作为用户，我想在导航或结果页顶部看到托盘数量角标，并进入 `/questions/compare`。 |
| US-03 | P0 | 作为用户，当我重复加入同一商品或超过 4 件时，我需要立刻明白失败原因。 |
| US-04 | P1 | 作为用户，我想按价格升降序排列对比卡片。 |
| US-05 | P1 | 作为用户，当商品价格高于我当时填写的预算时，我希望被醒目标出。 |
| US-06 | P1 | 作为登录用户，我想把托盘中的单件或全部加入某个心愿单。 |
| US-07 | P2 | 作为用户，我想查看本次问卷的会话洞察（均价、超预算数、对象/分类摘要）。 |
| US-08 | P2 | 作为用户，我想导出一份纯文本对比备忘（复制到剪贴板即可，不需后端）。 |

---

## 第 3 章 信息架构与导航

### 3.1 入口

- 问卷结果页：每条推荐操作区增加按钮，文案默认「加入对比」；已在托盘中则显示「已在对比」且 disabled。
- Navbar：在礼盒问卷入口（RedeemIcon 一带）附近增加对比入口，显示数量；数量为 0 时仍可进入对比页看空状态。
- 角标数字读取 `state.qct.tray.items.length`，不得另造平行计数 state。

### 3.2 页面结构 `/questions/compare`

区域从上到下：

1. 页头：标题「礼物对比」+ 副文案一句 + 清空按钮
2. 工具条：排序 Select（`priceAsc` \| `priceDesc` \| `newest`）+ 密度切换（`comfortable` \| `compact`）
3. 卡片栅格：每卡含图、标题、价格、超预算提示、移除、加入心愿单
4. 页脚：批量加入默认心愿单 + 复制对比备忘

### 3.3 页面结构 `/questions/compare/insight`（后续里程碑）

1. 本次问卷参数回显：budget、person、category
2. 指标卡：count、avgPrice、maxPriceTitle、overBudgetCount
3. 简单列表：托盘条目标题与价格
4. 若 `giftfinder:qct:session:v1` 不存在，展示 QCT_E005 友好态并链回 `/questions`

---

## 第 4 章 数据契约（中段核心：实现必须逐字段对齐）

### 4.1 TrayItem（托盘条目）——字段名锁定

```json
{
  "listingId": "string|number",
  "title": "string",
  "price": "number",
  "imageUrl": "string",
  "productUrl": "string",
  "sourceBudget": "number",
  "sourcePerson": "string|string[]",
  "sourceCategory": "string|string[]",
  "addedAt": "number"
}
```

说明：

- `listingId` 是唯一键；比较时统一 `String(listingId)`。
- `price` 必须是 number；若上游是字符串，adapter 内 `Number(...)`，失败则拒绝并 QCT_E006。
- `sourceBudget` 取加入瞬间 `state.questions.budget`。
- `sourcePerson` / `sourceCategory` 取加入瞬间问卷值，供洞察页使用，禁止之后再「猜」。

### 4.2 TrayState

```json
{
  "items": "TrayItem[]",
  "updatedAt": "number"
}
```

### 4.3 SessionSnapshot

（完成问卷进入结果页时写入，或首次加入对比时若缺失则补写）

```json
{
  "budget": "number",
  "person": "any",
  "category": "any",
  "savedAt": "number",
  "resultPath": "string"
}
```

### 4.4 PrefsState

```json
{
  "sort": "priceAsc|priceDesc|newest",
  "density": "comfortable|compact"
}
```

### 4.5 localStorage 序列化

- 直接 `JSON.stringify` 对应对象；`HYDRATE` 时若 parse 失败则回落空托盘并 `console.warn`，不得白屏。
- 三个键互相独立；`CLEAR` tray 不得误删 session，除非用户显式清会话（本阶段可不做「清会话」按钮，但代码勿耦合删除）。

### 4.6 与心愿单对接字段映射

| TrayItem | 心愿单侧 |
| :--- | :--- |
| title | gift.name 或现有 product.title 路径 |
| price | gift.price |
| imageUrl | gift.image_url |
| productUrl | gift.url |
| listingId | gift.listingId（若模型/接口已支持） |

若现有 thunk 期望 Etsy raw product 形状，允许写薄适配函数 `trayItemToWishlistPayload(item)`，但该函数必须单独文件并含 JSDoc。

---

## 第 5 章 交互细节与文案

5.1 加入对比成功：按钮变为「已在对比」；角标 +1。  
5.2 重复加入：提示「该礼物已在对比托盘中」(QCT_E001)，托盘不变。  
5.3 已满：提示「对比托盘最多 4 件，请先移除后再添加」(QCT_E002)。  
5.4 超预算：当 `price > sourceBudget`，卡片显示「超出预算 $X.XX」（X.XX 为差额）。  
5.5 空托盘文案：「还没有待对比的礼物。回到问卷结果页挑几件吧。」并提供按钮链到 `/questions`。  
5.6 未登录加心愿单：提示需登录（QCT_E003），可链到 `/login`。  

5.7 复制备忘模板（必须按此骨架生成文本）：

```text
--- GiftFinder 对比备忘 ---
预算：${budget}
条目数：${n}
1. {title} — $price
2. ...
生成时间：ISO 字符串
---------------------------
```

5.8 排序定义：

- `priceAsc`：price 升序
- `priceDesc`：price 降序
- `newest`：addedAt 降序  
  默认 `sort=newest`，`density=comfortable`。

5.9 `compact` 密度：减小卡片 padding/图片高度即可，不要求像素级设计稿。

---

## 第 6 章 文件与模块拆分建议（架构约束落地）

推荐（可微调路径，但必须分文件）：

```text
client/store/qct/actions.js
client/store/qct/reducer.js
client/store/qct/selectors.js
client/store/qct/storage.js          # 三个键的 load/save
client/store/qct/format.js           # 金额格式化、备忘文本、差额
client/components/qct/CompareBadge.js
client/components/qct/ComparePage.js
client/components/qct/CompareCard.js
client/components/qct/CompareToolbar.js
client/components/qct/InsightPage.js # 后续
```

另外：

- 在 `client/store/index.js` 注册 qct reducer
- 在 `client/Routes.js` 注册 `/questions/compare` 与后续 insight
- 在 Navbar 接入 CompareBadge
- 在 `Questions/Result.js` 仅连接 dispatch/selector 与按钮 UI

**禁止**：把 `storage.js` 逻辑内联进 `CompareCard.js`。

---

## 第 7 章 里程碑切割（跨轮交付边界）

### M1（第 1 轮）

- 建立 qct Redux + localStorage(tray)
- Result 页加入对比 + 去重 + 上限 4 + 错误提示
- Navbar/结果页可见数量
- 路由 `/questions/compare` 基础列表（图、标题、价格、外链、移除、清空）
- 进入结果页或首次加对比时写入 session 快照到 `giftfinder:qct:session:v1`
- 遵守第 0 章全部不变量与第 4.1 字段

### M2（第 2 轮）

- 排序与密度 prefs
- 超预算高亮与差额文案
- 空状态完善
- 工具条 UI

### M3（第 3 轮）

- 单条/批量加入心愿单
- 复制对比备忘
- 与登录态分支

### M4（第 4 轮）

- `/questions/compare/insight` 洞察页
- 摘要指标
- 回溯校验第 0 / 4 / 5 / 7 / 8 / 13 章一致性

---

## 第 8 章 验收清单（QA Checklist）

| ID | 验收项 |
| :--- | :--- |
| QA-01 | 未登录也可使用托盘（因纯前端），刷新不丢。 |
| QA-02 | 同一 listingId 点两次，条数仍为 1。 |
| QA-03 | 第 5 次添加失败，前 4 条不变。 |
| QA-04 | `/questions/compare` 直接访问不崩溃。 |
| QA-05 | CLEAR 后角标为 0，localStorage tray 为空数组或等价空态。 |
| QA-06 | 价格展示永远 `$x.xx`。 |
| QA-07 | 不因本功能新增 package.json dependencies。 |
| QA-08 | Result 原有重新开始/问卷数据不被破坏。 |
| QA-09 | session 键存在且含 budget 字段。 |
| QA-10 | 代码中可搜到全部 8 个 action type 字符串字面量（可分批出现于各里程碑）。 |

---

## 第 9 章 风险、兼容与回滚

9.1 Etsy 字段不稳定：Result 现有 fetch 结构以 `results[].listing_id` / `title` / `price` / `MainImage` / `url` 为准；若缺失 image，使用占位空串，不得抛未捕获异常。  
9.2 旧浏览器无 localStorage：try/catch，失败则仅内存态，并在对比页顶部显示弱提示「无法持久化到本地」。  
9.3 回滚：移除 routes 与 navbar 入口、卸载 reducer 即可；localStorage 键可残留无害。  
9.4 与首页 ProductCard 关系：本阶段**不要求**首页也能加入 QCT；若顺手做了也不扣分，但不得破坏心愿单菜单。

---

## 第 10 章 附录 A — 伪 API（前端意图层，非真实 HTTP）

```text
intent AddToTray(itemInput) -> { ok: true } | { ok:false, code }
intent RemoveFromTray(listingId) -> void
intent ClearTray() -> void
intent SetSort(sort) -> void
intent SetDensity(density) -> void
intent SaveSession(snapshot) -> void
intent BuildMemo(tray, session) -> string
intent Summarize(tray) -> { count, avgPrice, maxPriceTitle, overBudgetCount }
```

**Summarize 规则：**

- `count = items.length`
- `avgPrice = count===0 ? 0 : round(sum(price)/count, 2)`
- `maxPriceTitle = 价格最高者的 title，并列取 addedAt 更新者`
- `overBudgetCount = items 中 price > sourceBudget 的数量`

---

## 第 11 章 附录 B — 埋点命名（仅前端 console.debug 即可）

事件名建议：

- `qct_tray_add_ok`
- `qct_tray_add_fail`
- `qct_tray_remove`
- `qct_tray_clear`
- `qct_memo_copy`
- `qct_wishlist_push`

在关键路径 `console.debug(eventName, payload)` 即视为满足「可观测」。

---

## 第 12 章 附录 C — 反例（明确不要做）

- 不要把托盘存到 cookie
- 不要用 sessionStorage 替代（必须 localStorage）
- 不要把 action type 写成 `ADD_QCT_ITEM` 等「更漂亮」的名字
- 不要引入 uuid 包生成 id（用 listingId）
- 不要在对比页用 iframe 嵌 Etsy
- 不要把预算单位改成「分」

---

## 第 13 章 文末针：必须原样导出的常量

在 `storage` 或 `format` 模块导出（名称精确）：

```js
QCT_STORAGE_TRAY = 'giftfinder:qct:tray:v1'
QCT_STORAGE_SESSION = 'giftfinder:qct:session:v1'
QCT_STORAGE_PREFS = 'giftfinder:qct:prefs:v1'
QCT_MAX_ITEMS = 4
QCT_MEMO_HEADER = '--- GiftFinder 对比备忘 ---'
```

任何重命名都会导致后续轮次验收失败。

---

## 附录 D — 假想用户访谈摘录（供上下文压力 / 产品语气参考）

> 访谈编号 I-07：「结果页八个链接我点开又关，根本记不住哪个更值。要是能先勾三个并排看价格和是不是超预算，我才会收藏。」  
> 访谈编号 I-11：「我预算填了 40，结果里好多看着便宜点进去超了。能不能直接标红？」  
> 访谈编号 I-14：「对比清单别搞太重，四五个封顶，多了选择困难。」  
> 访谈编号 I-16：「最好能一键复制一段文字发给室友帮我挑。」  
> 访谈编号 I-18：「我登没登录都行先对比；决定买了再登录加心愿单也行。」

以上访谈仅强化产品动机；**硬性约束仍以第 0–13 章为准**。

---

## 附录 E — 与现有代码触点（实现前建议阅读）

| 区域 | 路径提示 |
| :--- | :--- |
| 问卷入口 | `client/components/Questions.js` |
| 结果页 | `client/components/Questions/Result.js` |
| 问卷 state | `client/store/questions.js` |
| 路由 | `client/Routes.js` |
| 导航 | `client/components/Navbar.js` |
| 商品卡/心愿单 | `client/components/ProductCard.js`、`client/store/wishlist.js` |
| 心愿单 API | `server/api/wishlist.js`、`server/api/gifts.js` |

实现时优先复用现有心愿单 thunk/API，避免平行造轮子。

---

## 附录 F — 边界条件矩阵（实现与 QA 共用）

| 场景编号 | 前置条件 | 用户动作 | 期望 | 错误码 |
| :--- | :--- | :--- | :--- | :--- |
| EC-01 | tray 空 | 打开 `/questions/compare` | 空态文案 + 回问卷按钮 | — |
| EC-02 | tray 空 | 点清空 | 无崩溃，仍为空 | — |
| EC-03 | tray 含 A | 再加 A | 条数不变，提示已在托盘 | QCT_E001 |
| EC-04 | tray 含 4 条 | 加第 5 条 | 拒绝写入，提示已满 | QCT_E002 |
| EC-05 | tray 含 4 条 | 移除 1 条后再加新项 | 成功，条数仍 ≤4 | — |
| EC-06 | price 字符串 `"19.99"` | 加入对比 | 入库为 number 19.99 | — |
| EC-07 | price 为 `""` / `null` | 加入对比 | 拒绝 | QCT_E006 |
| EC-08 | price=45, sourceBudget=40 | 渲染卡片 | 显示超出预算 $5.00 | — |
| EC-09 | price=40, sourceBudget=40 | 渲染卡片 | 不显示超出（严格大于） | — |
| EC-10 | 未登录 | 点加入心愿单 | 提示登录并链 `/login` | QCT_E003 |
| EC-11 | 已登录但默认清单缺失 | 批量加入默认清单 | 友好失败 | QCT_E004 |
| EC-12 | session 键被手动删 | 打开 insight | 友好态 | QCT_E005 |
| EC-13 | localStorage 抛异常 | 任意写入 | 内存态可用 + 弱提示 | — |
| EC-14 | 刷新页面 | — | tray/prefs/session 按键恢复 | — |
| EC-15 | CLEAR tray | — | session 键仍在 | — |
| EC-16 | sort=priceAsc | 价格 30/10/20 | 显示顺序 10→20→30 | — |
| EC-17 | sort=newest | addedAt 不同 | 新加入的在前 | — |
| EC-18 | density=compact | 切换 | 卡片更紧凑，数据不变 | — |
| EC-19 | 复制备忘 | tray 2 条 | 剪贴板含 MEMO_HEADER 与两条标题 | — |
| EC-20 | 批量加心愿单 | 其中 1 条已在清单 | 成功 N=其余，跳过 M=1 | — |

说明：EC-09 是常见误实现点——「大于等于」标红不合格，必须 `price > sourceBudget`。

---

## 附录 G — 示例 Fixture（可粘贴到单测或手工构造）

### G.1 合法 TrayItem 样例

```json
{
  "listingId": 88442201,
  "title": "Handmade Ceramic Mug - Ocean Blue",
  "price": 28.5,
  "imageUrl": "https://example.invalid/mug.jpg",
  "productUrl": "https://www.etsy.com/listing/88442201",
  "sourceBudget": 30,
  "sourcePerson": ["Friend"],
  "sourceCategory": ["Home"],
  "addedAt": 1710000000000
}
```

入库后展示价必须格式化为 `$28.50`（注意补齐两位小数）。

### G.2 合法 SessionSnapshot 样例

```json
{
  "budget": 30,
  "person": ["Friend"],
  "category": ["Home"],
  "savedAt": 1710000001000,
  "resultPath": "/questions/result"
}
```

### G.3 Prefs 默认值

```json
{
  "sort": "newest",
  "density": "comfortable"
}
```

### G.4 非法 / 应拒绝样例

```json
[
  { "note": "缺 listingId", "title": "X", "price": 10 },
  { "note": "price 非数字", "listingId": 1, "title": "X", "price": "abc" },
  { "note": "重复键测试用", "listingId": "1", "title": "dup", "price": 1 }
]
```

### G.5 Summarize 期望（基于 3 条假数据）

假设 items：

1. price 10, sourceBudget 30, title "A", addedAt 1  
2. price 50, sourceBudget 30, title "B", addedAt 2  
3. price 50, sourceBudget 40, title "C", addedAt 3  

则：

- count = 3  
- avgPrice = 36.67（round((10+50+50)/3, 2)）  
- maxPriceTitle = "C"（并列最高价取 addedAt 更大者）  
- overBudgetCount = 2（B 与 C）

此数值是第 4 轮洞察页的**对拍样例**；实现允许浮点展示为 `$36.67`。

---

## 附录 H — 手工验收脚本（给评测人 / Agent 自测）

### H.1 冒烟（约 5 分钟）

1. `docker-compose up -d --build` 或本地 `npm run start:dev`，打开站点。  
2. 进入 `/questions`，完成预算/对象/分类，到达结果页。  
3. 对 2 个不同商品点「加入对比」，角标变为 2。  
4. 对第 1 个商品再点一次，应提示已在托盘，角标仍为 2。  
5. 打开 `/questions/compare`，见 2 张卡；刷新浏览器，仍为 2。  
6. 再加入直至 4；第 5 次失败。  
7. 清空后角标 0，空态可见。

### H.2 M2 回归

1. 加入价格明显低于/高于预算的商品各至少 1 个。  
2. 切换 priceAsc / priceDesc / newest，观察顺序。  
3. 切换 compact，确认布局变化但条数不变。  
4. 刷新后 sort/density 仍保持。

### H.3 M3 回归（需登录，可用 seed 用户 `cody` / `123`）

1. 未登录点「加入心愿单」→ 应要求登录。  
2. 登录后单条加入，到账户心愿单确认出现。  
3. 批量加入，确认成功/跳过汇总文案。  
4. 复制备忘，粘贴到记事本，确认首行等于 `--- GiftFinder 对比备忘 ---`。

### H.4 M4 回归

1. 有 session + tray 时打开 `/questions/compare/insight`，核对四个指标。  
2. 删除 `giftfinder:qct:session:v1` 后刷新 insight，应 QCT_E005。  
3. 用附录 G.5 构造数据对拍 maxPriceTitle / overBudgetCount。

---

## 附录 I — 修订历史（上下文干扰项：勿把旧版命名当现行）

| 版本 | 日期 | 变更摘要 | **是否作废** |
| :--- | :--- | :--- | :--- |
| v0.1 | 2026-05-01 | 初稿，存储键曾用 `gf_compare_v0` | 是，禁止使用 |
| v0.3 | 2026-06-12 | action 曾用 `ADD_COMPARE_ITEM` | 是，禁止使用 |
| v0.5 | 2026-07-01 | 上限曾定为 6 | 是，现行上限 4 |
| v0.7 | 2026-07-20 | 洞察路由曾用 `/compare/stats` | 是，现行 `/questions/compare/insight` |
| v0.9 | 2026-08-01 | 现行稿；键与 action 以第 0/13 章为准 | **否，现行有效** |

> **Needle**：若模型引用 `gf_compare_v0` 或 `ADD_COMPARE_ITEM` 或上限 6，视为未读修订历史、指令遵循失败。

---

## 附录 J — 文案本地化表（中文现行）

| key | 中文文案 |
| :--- | :--- |
| tray.add | 加入对比 |
| tray.added | 已在对比 |
| tray.full | 对比托盘最多 4 件，请先移除后再添加 |
| tray.dup | 该礼物已在对比托盘中 |
| tray.empty | 还没有待对比的礼物。回到问卷结果页挑几件吧。 |
| tray.clear | 清空对比 |
| compare.title | 礼物对比 |
| overBudget | 超出预算 {amount} |
| wishlist.needLogin | 登录后才能加入心愿单 |
| memo.copied | 对比备忘已复制 |
| insight.title | 本次问卷洞察 |
| insight.missingSession | 找不到本次问卷快照，请重新完成问卷 |

`{amount}` 必须已是 `$x.xx` 格式字符串。

---

## 附录 K — 状态机（托盘条目视角）

```text
[不在托盘] --ADD成功--> [在托盘]
[在托盘] --重复ADD--> [在托盘] + E001（状态不变）
[在托盘] --REMOVE--> [不在托盘]
[任意] --CLEAR--> [不在托盘]（全部）
[在托盘满4] --ADD新项--> [仍满4] + E002
[在托盘] --推心愿单成功--> [在托盘]（不自动移除）
```

推心愿单**不会**自动 REMOVE；这是 M3 的显式产品决策（见访谈 I-18 与 US-06 注释意图：对比与收藏解耦）。

---

## 附录 L — 与首页/问卷 Redux 的共存规则

1. `state.questions` 仍由原 `SET_BUDGET` / `SET_PERSON` / `SET_CATEGORY` / `RESET_STATE` 管理；QCT 不得改名这些 action。  
2. 问卷「重新开始」若 dispatch `RESET_STATE`，**不强制**清空 tray（避免误删对比）；但新一次「加入对比」必须用**新的** sourceBudget/person/category 写入新 TrayItem。  
3. `state.auth` 仅影响心愿单写入，不影响 tray CRUD。  
4. 禁止把 tray 存进 `state.questions` 或 `state.wishlist` 混用。

---

*文档结束。实现以第 0–13 章 + 附录 F/G/I/K 的硬性规则为准；附录 D/H/J 为辅助。*
