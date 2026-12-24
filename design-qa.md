# Design QA

source visual truth path: `/private/var/folders/3m/rbqqd38510n75jhx9_wfyrx40000gn/T/codex-clipboard-50e52196-0b0a-4464-945c-9f952bf91722.png`, interpreted together with the latest user-specified overrides.
implementation screenshot: browser-rendered capture from `http://localhost:4174/access/apps` with the interface-detail modal open (captured in the in-app browser; no persistent image file retained).
viewport: implementation `1440 x 900` CSS px, device scale factor `1`; source `2430 x 1236` px.
state: 接入中心 > 注册与授权 > 接口明细.
density normalization: reviewed at desktop 1x visual scale. The reference screenshot uses a wider viewport, so layout was assessed against the modal's content insets, type scale, and table treatment rather than browser chrome.

## Evidence

- Browser capture confirms a `1200 x 600` modal. The table is `1152px` wide inside the dialog, leaving the requested `24px` content inset on both sides.
- The table body's `clientHeight` is `367px`, its `scrollHeight` is `592px`, and `overflow-y` is `auto`; its reusable floating scrollbar remains visible. The table border has a `1px` bottom edge and is not clipped.
- The fixed title is `接口明细`; the management hint sits directly underneath at a `4px` gap. The modal header's lower border resolves to `0px none`.
- The interface table contains 13 realistic records. Multi-method data displays as `GET、POST` in plain secondary-color text.
- Status tags resolve to `14px` text, `2px` rectangular corners, semantic fills, and matching colored borders. `查看` and `修改` use the theme color; `删除` remains a danger action.
- Browser console: no error-level messages. `npm run build` passed.

## Findings

No actionable P0, P1, or P2 differences remain. The reference's application-name suffix, header divider, method chips, and pill-style statuses are intentionally replaced by the latest explicit requirements.

## Required Fidelity Surfaces

- Fonts and typography: title, supporting text, table headers, data cells, and action links use the existing Ant Design admin density; status text is `14px`.
- Spacing and layout rhythm: the table uses the specified 24px horizontal inset and retains visible bottom clearance within the fixed-height dialog.
- Colors and visual tokens: the table header uses `--color-table-header-bg`; action and status colors follow the existing theme and semantic tokens.
- Image quality and asset fidelity: this modal has no visual-image assets. Existing IconPark icons remain in use.
- Copy and content: title and help text exactly follow the latest request; the method separator is `、`.

## Comparison History

1. Earlier versions retained a rounded status tag. Fixed it to the Ant Design-style rectangular `2px` corner treatment.
2. Final browser capture verified the insets, non-clipped table bottom border, fixed-height scrolling, status treatment, and updated copy.

## Implementation Checklist

- [x] Apply the fixed title and 4px supporting-text spacing.
- [x] Remove the modal-header divider.
- [x] Set table content insets to 24px and preserve the table bottom border.
- [x] Use plain gray method text and `GET、POST` for multi-method rows.
- [x] Apply theme links and rectangular, outlined status tags.
- [x] Verify scroll behavior, console output, and production build.

## Latest Interface Editor Verification

- [x] The interface editor reuses the application-detail form labels, sizing, and floating scrollbar container.
- [x] `序号` is disabled and displays `系统自动生成`; create mode generates the API code on save.
- [x] `调用方式` is a checkbox group limited to `GET` and `POST`, with only `GET` selected by default.
- [x] `状态` is a radio group with `启用` selected by default.
- [x] Optional `接口文档` textarea is present and included in the saved interface record.
- [x] Browser verification at `http://localhost:4173/base/admin` showed the requested state; `npm run build` passed after the change.

## Latest Interface Detail Verification

source visual truth path: `/private/var/folders/3m/rbqqd38510n75jhx9_wfyrx40000gn/T/codex-clipboard-81de5f46-acf5-4a4e-bd7b-e04027eaafc1.png`.
implementation screenshot: browser-rendered capture from `http://localhost:4173/access/apps` with the interface-detail modal open.
viewport: implementation `1280 x 720` CSS px; source `2404 x 1204` px, normalized by comparing the modal table's desktop layout and visible controls rather than browser chrome.
state: 接入中心 > 注册与授权 > 接口明细.

**Findings**

No actionable P0, P1, or P2 differences remain for this requested update.

**Evidence**

- The implementation table headers are `序号、接口名称、调用方式、接口地址、状态、操作`; the standalone `接口文档` column is absent.
- The first row's operation order is `查看接口文档、修改、删除`, and the same order is rendered for every visible row.
- The table colgroup resolves the interface-address column to `400px`; table minimum width and horizontal-scroll width resolve to `1160px`.
- Focused review of the table body confirms the longer address field remains legible before ellipsis, the action links stay on one row, and status/tag colors remain unchanged.
- There are no added image assets in this UI; existing IconPark and Ant Design visual treatments are preserved. Copy, labels, tokens, typography, table spacing, and border treatment match the existing dialog.

**Implementation Checklist**

- [x] Remove the standalone interface-document table column.
- [x] Add `查看接口文档` as the first operation action.
- [x] Set the interface-address column width to `400px` and adjust the table width.
- [x] Validate in the browser and run `npm run build`.

## Latest Data Permission Verification

source visual truth path: `/private/var/folders/3m/rbqqd38510n75jhx9_wfyrx40000gn/T/codex-clipboard-8f8a8ef1-37f5-4d7d-b00f-9d8d1a7a7187.png`.
implementation screenshot: browser-rendered capture from `http://localhost:4173/access/apps` with the 配置数据权限 modal open and the 删除 permission expanded.
state: 接入中心 > 注册与授权 > 配置数据权限 > 基础数据表 > 删除 > 数据过滤条件.

**Findings**

No actionable P0, P1, or P2 differences remain for the requested adjustments.

**Evidence**

- The sidebar list, category rows, and table-item rows resolve to `259px` wide and `40px` high.
- Expanded configuration titles resolve to `14px / 22px`; helper copy resolves to `12px / 20px` with a `4px` title-to-copy gap.
- The collapse control retains a `16px` list inset (rendered `17px` including the container border); 添加条件 uses `var(--color-brand)`.
- After adding a condition, both condition selectors render IconPark's `Down` glyph as their suffix icon.
- Typography, spacing, semantic colors, copy, and existing visual assets remain aligned with the application design system. No image assets were added or changed.

**Implementation Checklist**

- [x] Set the sidebar menu geometry.
- [x] Normalize expanded-section title and helper-copy typography.
- [x] Apply the themed add-condition link and right-side spacing.
- [x] Use IconPark suffix icons for added-condition selects.
- [x] Verify the expanded state in the browser and run a production build.

final result: passed

## 接入中心 · 日志管理

### 核对范围

需求和截图来自 `河工大-日志管理-操作详情明细/` 下的同名 Markdown 和 `图片和附件/`。第三方接口调用列表沿用现有日志页规范。抽屉以原型为基础，分隔线、请求内容间距和基本信息布局按最新三张标注图调整。

| 来源图片 | 实现截图对应页面和状态 | 尺寸与比对方式 |
| --- | --- | --- |
| QQ_1797228572061.png | [接口调用首页](http://127.0.0.1:4173/#/access/log-api)，未筛选 | 原图 2436 × 1279，约 1.5 倍，顶部已裁切。实现 1624 × 908 CSS px，截图 1624 × 908 px，保留完整导航和分页。 |
| 抽屉原型 | [首条「创建日程」成功记录的完整预览](docs/qa/log-api-detail.jpg) | 原图 2490 × 1552 px，按 1.5 倍折算。实现视口 1660 × 1035 CSS px，像素比 1，截图 1660 × 1035 px。对照全页和右侧 680 px 内容区。 |
| 图 1、图 2、图 3 | 同页右侧抽屉，局部对照基本信息、请求头、请求体及分区 | 标注图分别为 1368 × 1650、1298 × 578、1516 × 194 px。按约 2 倍密度核对排版，间距以浏览器实测 CSS px 为准。 |
| 顶部栏、请求间距、字段间距 | [调用日志明细](docs/qa/log-api-detail.jpg)，成功状态 | 最新标注图分别为 1374 × 1672、1322 × 782、1290 × 366 px。按约 2 倍密度并排对照，在 1280 × 720 和 1660 × 1035 视口测量元素间距。 |
| QQ_1796978445390.png | [基础表变更](http://127.0.0.1:4173/#/access/log-table)，第一组发布事件 | 原图 3108 × 1514，约 1.65 倍，右侧已裁切，包含管理员日志标注。实现 1884 × 918 CSS px，截图 1884 × 918 px。按箭头核对事件类型和详情列。 |
| QQ_1797228695931.png | 接口调用首页底部的分页器 | 原图 1218 × 257，约 1.5 倍。核对 1624 × 908 视口下 650 × 65 px 局部，忽略原图上方留白。 |

### 发现与复验

- **P1，调用明细分组。** 初版把请求与响应并排展示，已调整为基本信息、请求信息、响应信息依次排列，结果标签移至标题旁。新版基本信息复用「操作详情」的信息框，图标、标签、值同行。请求 ID 和 HTTP 状态码组成首行，保留复制入口。十个字段共五行，均为 22 px 行高，图标 16 px，边框圆角 6 px，内边距 16 px，行列间距 8 px。
- **P2，顶部栏和字段间距。** 已移除顶部栏底线和两处分区横线，保留信息框边框。标题距上、左边缘及下方内容均为 24 px。关闭按钮为 32 × 32 px，距顶部和右侧各 20 px。抽屉中十个标签与对应值的额外间距从 8 px 改为 0 px，基础数据操作的原弹窗仍为 8 px。
- **P2，请求内容间距。** 请求头代码框底部至「请求体」标签顶部从 8 px 改为 12 px。开发版和独立版均实测两个标签至各自代码框顶部的间距仍为 4 px，未发现横向裁切。
- **滚动与反馈。** 请求头、请求体和响应分别显示完整格式化 JSON。在 1660 × 1035 视口，成功样例的三个区域均完整显示。1280 × 720 时可滚动到响应末行，标题和结果保持可见。复制提示显示期间也能立即关闭抽屉。开发预览和独立版均无新增控制台报错。
- **P2，列宽与阅读。** 1280 × 720 时原有固定宽表格裁掉了右侧结果列，授权说明大量省略。改用容器相对列宽，授权对象、角色和详情最多显示两行。在 1180 × 768、1280 × 720 下复验表头和操作列，均在可见范围内。1280 × 720 下多角色说明实际高度 60 px，显示 40 px，悬停提示包含整段。双行内可见的角色无提示。1440 × 900 的独立版首屏可见十条授权和分页。
- **右侧列宽。** 在 1911 × 820 视口下，基础表变更和授权记录的来源 IP、结果列分别为 162 px 和 120 px，基础数据操作、第三方接口调用的操作列分别为 104 px 和 128 px。缩至 1180 × 768 时，四张表的表头和行内容仍对齐，按钮与结果标签均完整显示。
- **接口列表高度。** 四页共用 50 px 表头、52 px 数据行和底部分页。1624 × 908 视口可同时看到十行和分页。更矮的窗口仅滚动表体，查询和分页保留。
- **空状态。** 初版无匹配记录时文字靠左。改为表体居中，复查零条和清空查询恢复 60 条两种状态。
- 日期范围清空后已同步清除输入内容和过滤条件。更换弃用的 Tag 属性后，复验期间开发预览和独立版控制台均无新增错误或警告。

### 视觉和操作核对

- 四个日志页均从筛选栏开始，没有额外的表格标题或示例标记。日期范围宽 242 px，输入框和下拉框宽 198 px，控件高 32 px。筛选项间隔 16 px，按可用宽度自动换行，查询生效后显示清空图标。
- 1280 × 720 视口下，接口调用、基础表变更和授权记录的表头及正文均为 13 px，分页顶部均为 639 px。1624 × 908 视口下，接口调用和基础数据操作的表头及正文均为 14 px，分页顶部均为 827 px。
- 表头使用 `--color-table-header-bg`，查询和查看使用品牌蓝。成功与失败分别有绿、红底色及文字。图标使用 IconPark，未添加位图或将原图标注作为界面内容。
- 「基础数据操作」保留 800 × 600 px 居中弹窗。「第三方接口调用」使用 680 px 宽的右侧抽屉，共用内容区滚动逻辑。标题固定，行高 24 px，内容内边距 24 px。标题 16 px，正文及分区标题 14 px、行高 22 px，标题字重 600。保留项目中文字体、状态色、遮罩和 IconPark 图标。JSON 使用 12 px 等宽字体，代码块使用浅色背景、6 px 圆角和 12 px 内边距。原型中的列表大标题、示例标签及旧菜单不在抽屉调整范围内。
- 菜单按正文命名。基础表按事件展示，不在列表中重现标注截图的嵌套窗口。HTTP 200 与业务失败可同时出现。数据为原型示例，未验证真实服务。

### 验证清单

- [x] 四页分页，10、20、50 条切换，跳至末页，条件查询回到第一页。
- [x] 基础数据操作详情，基础表同日筛选和清空，单个角色匹配多个角色的授权。
- [x] 接口调用组合查询、清空查询、无结果、成功和失败详情抽屉、复制请求 ID 并粘贴回查。
- [x] 打开独立版 `接入中心.html`，核对授权双行内容和 403 响应。通过生产构建和日志数据一致性检查。

final result: passed
