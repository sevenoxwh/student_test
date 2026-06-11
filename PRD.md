# 高校智慧宿舍管理系统（SDMS）AI 产品需求文档（PRD）- MVP 版

> **版本**：v1.0（定稿）
> **日期**：2026-06-10
> **状态**：已确认，待开发

---

## 🛠️ 一、 方案设计与避坑指南

### 1.1 核心逻辑
前端采用**"AI Agent 指挥中心"**式的沉浸式布局，以大模型对话为统一交互入口，通过自然语言指令驱动后台业务（查寝、报修、请假查询）。同时保留**"经典管理模式"**切换开关，方便习惯传统 Web 后台的用户或领导快速上手。

后台采用轻量级 Node.js 服务，内嵌 SQLite 模拟数据库，集成 LangChain 做 RAG 检索和 Agent 工具编排，调用国内云端大模型 API 实现推理。数据大屏通过 Server-Sent Events (SSE) / WebSocket 模拟实时数据流更新。

### 1.2 关键技术栈

| 层级 | 技术选型 | 选型理由 |
|------|----------|----------|
| 前端框架 | Vue 3 + Vite + Tailwind CSS | 轻量、快速实现 Agent 感卡片式布局与深色科技风 |
| 可视化引擎 | ECharts 5 | 大屏图表成熟，支持热力图、关系图、动态数据下钻 |
| 后端服务 | Node.js + Express / NestJS | 团队易维护，JavaScript 全栈降低 Mock 数据构造门槛 |
| AI 编排层 | LangChain.js | 成熟的 Agent 工具调用链、RAG 检索链、Prompt 模板管理 |
| 向量数据库 | ChromaDB（本地模式） | 零配置、内网友好、无需额外 Docker 依赖 |
| 大模型 API | 通义千问 Qwen-Turbo / DeepSeek-V2 | 国内低延迟、长上下文、API 成本可控 |
| 业务数据库 | SQLite 3 | 演示级、零配置、单文件即可迁移 |
| 实时通信 | Socket.io | 大屏数据推送、Agent 流式打字机效果 |

### 1.3 避坑预警

1. **Agent 工具调用失控（高危）**：当 AI 同时接入"规章制度 RAG"和"动态数据库查询"时，容易出现"该查文档时去查表，该查表时去瞎编"的意图识别错误。必须在 System Prompt 中严格定义工具选择逻辑与触发条件。
2. **Token 消耗与延迟（中危）**：动态数据查询 → RAG 检索 → 大模型生成，链路较长。若前端不做流式输出（Streaming），用户等待时间可能超过 5 秒，直接破坏 Agent 沉浸感。**必须开启 SSE 流式响应。**
3. **Mock 数据一致性（中危）**：纯 Mock 的自动化查寝数据若不设计基础业务规则（如"请假人员自动排除未归名单"），会导致"请假了还被查寝"的低级逻辑错误，演示时极其尴尬。
4. **长文本上下文超限（低危）**：若规章制度文档总量过大，直接塞入 Prompt 会超限。必须采用**语义切分 + 向量检索**，严禁全文注入。

---

## 二、 产品概述与需求锚定

### 2.1 产品定位
**宿小管 AI** —— 高校宿舍管理的智能 Agent 操作系统。它不是传统意义上的"后台管理系统」，而是一个以自然语言为交互主轴、以数据大屏为视觉焦点的沉浸式 AI 指挥中枢。

同时，系统支持**"Agent 模式 / 经典管理模式"**一键切换，兼顾创新演示与传统管理习惯。

### 2.2 核心价值主张（MVP）
> **一句话**：让宿管和学生在 3 句话内完成信息查询与事务办理，让校领导在 1 块大屏上实时洞察宿舍全局态势。

### 2.3 目标用户与场景

| 角色 | 核心场景 | 在本系统中的交互方式 |
|------|----------|---------------------|
| 学生 | 查规章、查报修进度、查寝状态 | 与 Agent 对话 + 卡片式结果 |
| 宿管 | 查看未归名单、处理工单、审批请假 | Agent 指令触发 + 管理卡片确认 |
| 校领导 | 宏观数据洞察、安全态势感知 | 全屏数据驾驶舱（大屏模式） |

---

## 三、 核心用户故事

### US-001 【P0】规章制度问答（学生）
> 作为学生，我想询问"宿舍能否使用电吹风"，以便了解安全规定。
- **Acceptance Criteria**：AI 必须给出明确结论（允许/禁止/有条件允许），并在卡片底部展示 `[引用来源：《宿舍安全用电手册》- 第2章第4条]`。

### US-002 【P0】动态数据查询（学生）
> 作为学生，我想问"我上周报修的灯怎么样了"，以便知道维修进度。
- **Acceptance Criteria**：AI 必须调用数据库查询工具，返回真实（Mock）工单状态；严禁大模型凭空编造进度。结果以工单卡片呈现，包含单号、状态、报修类型、预计完成时间。

### US-003 【P0】数据大屏总览（校领导/宿管）
> 作为校领导，我想在屏幕上实时看到"今日在寝率、未处理报修数、安全预警"，以便快速掌握全局。
- **Acceptance Criteria**：大屏展示至少 6 项核心指标；点击指标可下钻弹窗查看明细；数据每 30 秒自动刷新（Mock 轮询）。

### US-004 【P0】智能报修工单流（学生/宿管）
> 作为学生，我通过 Agent 提交"宿舍灯管闪烁"，系统自动生成工单并分配维修工。
- **Acceptance Criteria**：支持自然语言报修（Agent 解析为结构化字段：类型、位置、描述）；宿管端可见工单看板（待处理/处理中/已完成）；学生可评价。

### US-005 【P1】自动化查寝（宿管）
> 作为宿管，我每晚 23:00 希望系统自动生成未归名单，以便快速确认安全异常。
- **Acceptance Criteria**：系统按 Mock 规则生成未归名单；已请假学生自动剔除；宿管可一键"确认"或"标记异常"；结果实时同步到大屏"安全预警墙"。

### US-006 【P1】请假审批与联动（学生/宿管）
> 作为学生，我提交请假申请，审批通过后自动加入当晚查寝免查名单。
- **Acceptance Criteria**：请假状态变更后，查寝 Mock 数据生成器必须感知并排除该学生。

### US-007 【P0】模式切换（全角色）
> 作为用户，我希望在 Agent 沉浸式界面和传统 Web 管理后台之间自由切换，以便满足不同使用习惯。
- **Acceptance Criteria**：顶部或悬浮球提供"🤖 Agent 模式 / 📋 经典模式"一键切换；切换后保留当前用户身份与上下文；经典模式具备传统左侧导航栏、表格、表单的 B 端布局。

---

## 四、 MVP 功能矩阵

| 模块 | 功能点 | 优先级 | 输入 | 输出 | AI 依赖度 | 备注 |
|------|--------|--------|------|------|-----------|------|
| **系统基础** | Agent 模式 / 经典模式切换 | **P0** | 点击切换按钮 | 界面布局整体切换 | **低** | 全局功能，满足不同用户习惯 |
| **AI 智能问答** | 规章制度 RAG 问答 | **P0** | 自然语言问题 | 带原文出处的答案卡片 | **高** | 向量检索 + 大模型生成 |
| **AI 智能问答** | 动态数据查询 | **P0** | 自然语言问题 | 数据库查询卡片 + 解释 | **高** | Agent Tool Use |
| **数据可视化大屏** | 全景指标 / 预警墙 / 资源图谱 | **P0** | Mock 实时数据流 | 可视化图表 + 下钻弹窗 | **低** | 纯前端 + Mock |
| **智能报修工单** | 全生命周期看板 | **P0** | 自然语言/表单 | 工单状态流转看板 | **中** | Agent 辅助解析 |
| **自动化查寝** | 未归名单生成 + 宿管确认 | **P1** | Mock 门禁数据 | 未归名单 + 大屏预警 | **中** | 规则引擎排除请假 |
| **请假审批** | 申请 + 审批 + 联动 | **P1** | 请假申请表单 | 审批结果 + 免查更新 | **低** | 状态联动查寝模块 |

---

## 五、 AI 策略深度设计

### 5.1 模型选型建议

- **主模型**：**通义千问 Qwen-Turbo** 或 **DeepSeek-V2**。两者在国内访问延迟低（<500ms首字），支持 Function Calling / Tool Use，且 128K 长上下文版本可覆盖大部分多轮对话场景。
- **备用模型**：若主模型 API 异常，降级至**文心一言 Ernie-Speed**（轻量、免费额度高，仅用于简单问答兜底）。
- **Embedding 模型**：用于制度文档向量化，选用 **BGE-M3**（通过 HuggingFace 本地运行或阿里云灵积 API），中文语义检索效果极佳。

### 5.2 Prompt 粗略策略

#### System Prompt（宿小管 AI 角色设定）

```text
你是高校智慧宿舍管理系统的 AI 助手"宿小管"。你的职责是：
1. 回答学生/宿管关于宿舍规章制度的问题（基于检索到的文档片段）。
2. 查询并回答关于动态业务数据的问题（如报修进度、查寝名单、请假状态）。
3. 辅助执行操作指令（如"打开数据大屏"、"我要报修"）。

【硬性规则】
- 回答规章制度问题时，必须在卡片底部引用原文出处（格式：[引用来源：《文档名》- 章节/条款]）。
- 回答动态数据问题时，必须先调用对应的数据库查询工具获取真实数据，再基于数据生成回答。严禁编造、推测、假设任何数据。
- 如果用户问题同时涉及规章制度和动态数据，优先查询数据，再补充相关规章说明。
- 如果检索不到相关制度条款或数据查询为空，明确告知："当前未找到准确依据/记录，建议联系人工宿管中心：010-XXXXXXX"。
- 涉及处分、安全、用电等关键条款时，即使已有检索结果，也必须强制附带出处索引。
```

#### Agent 工具定义（Tools）

| 工具名 | 触发条件 | 功能 |
|--------|----------|------|
| `query_regulation(question)` | 用户询问"能不能/是否可以/规定是什么"等规则类问题 | 向 ChromaDB 检索 top-3 相关文档片段 |
| `query_repair_status(student_id, time_range)` | 用户询问报修进度 | 查询 SQLite `repairs` 表 |
| `query_attendance(building_id, date)` | 用户询问查寝/未归情况 | 查询 SQLite `attendance` 表 |
| `query_leave_status(student_id)` | 用户询问请假状态 | 查询 SQLite `leaves` 表 |
| `create_repair_ticket(student_id, type, location, desc)` | 用户表达报修意图 | 向 SQLite 插入新工单记录 |

### 5.3 幻觉兜底降级方案（已确认：B 方案 - 原文出处索引）

| 场景 | 兜底机制 | 前端展示 |
|------|----------|----------|
| **规章制度问答** | 向量检索相似度 < 0.75 时，拒答并引导人工 | 展示："未在规章制度中找到准确依据，请查阅《学生手册》或致电宿管中心。" |
| **规章制度问答（正常）** | 检索成功，由大模型生成回答 | 回答卡片底部高亮展示 `[引用来源：《XXX》- 第X章第X条]`，点击可弹窗查看原文 |
| **动态数据查询** | 强制走 Tool Use，大模型不直接生成数据 | 若查询结果为空，展示："未查询到相关记录，请确认信息后重试。" |
| **动态数据查询（异常）** | 数据库连接失败或工具调用报错 | 展示："数据查询服务暂时异常，请稍后重试或联系管理员。" |
| **多工具混淆（高危）** | Agent 错误选择了工具 | 后端增加"工具选择校验层"：若用户问规章但 Agent 调了查表接口，自动拦截并重试规章检索 |

---

## 六、 UI/UX 设计原则：Agent 沉浸式 + 经典管理模式

> **核心设计理念：默认 Agent 化，兼容传统化。**

### 6.1 Agent 模式（默认 / 演示主推）

#### 布局范式（非传统 B 端）
- **摒弃元素**：左侧导航栏、顶部面包屑、多级菜单、传统表格占满屏幕。
- **采用结构**：
  - **全屏深色背景**（科技灰蓝 `#0B1120` 为基底）。
  - **居中悬浮对话面板**：占据屏幕中下部 1/3，圆角玻璃拟态（Glassmorphism），始终可输入。
  - **四周 HUD 式信息区**：顶部显示当前时间/系统状态；左右两侧可滑出"我的工单"、"今日查寝"等辅助面板；右下角常驻"宿小管"AI 头像球。
  - **大屏指令触发**：用户输入"打开大屏"或点击顶部状态栏的"Dashboard"按钮，整个界面平滑过渡为全屏数据驾驶舱（保留右下角 AI 头像，随时可呼出对话）。

#### 交互范式
- **自然语言即导航**：没有"点击菜单进入报修页"，而是学生对 Agent 说"我要报修宿舍灯坏了" → Agent 解析意图 → 右侧滑出报修填写卡片 → 学生确认提交。
- **卡片化信息展示**：AI 返回的工单列表、查寝名单、规章制度，全部以**可横向滑动或纵向折叠的信息卡片**呈现，而非表格。卡片内支持直接操作（如"确认收悉"、"一键审批"、"查看详情"）。
- **流式输出动效**：AI 回答采用 SSE 流式打字机效果，光标闪烁，营造实时思考感。
- **异常状态可视化**：大屏上的"未归异常"数字若 >0，采用呼吸灯红光微动效；Agent 遇到查询错误时，头像边框变为橙色并显示"连接异常"徽标。

### 6.2 经典管理模式（兼容 / 传统用户）

- **布局结构**：采用标准 B 端后台布局：左侧固定导航栏（Dashboard、房源管理、工单管理、查寝管理、请假管理、制度管理）、顶部顶部栏（用户信息、模式切换按钮、消息通知）、中间内容区（表格、表单、详情页）。
- **交互方式**：传统的"点击菜单 → 进入页面 → 填写表单 → 提交"流程。
- **数据展示**：以 Element Plus / Ant Design 规范表格为主，支持筛选、分页、导出 Excel。
- **适用场景**：宿管日常高频操作、领导查看详细报表、批量数据录入与审批。

### 6.3 模式切换设计
- **切换入口**：顶部导航栏右侧或 Agent 界面左上角，提供"🤖 Agent 模式 / 📋 经典模式"切换开关。
- **状态保持**：切换模式时，保留当前登录用户身份、未读消息数、会话上下文（Agent 模式下）。
- **路由同步**：Agent 模式下通过自然语言触发的操作（如"打开报修管理"），切换至经典模式后，自动定位到对应菜单页面。

### 6.4 色彩与字体建议
- **主色调**：科技蓝 `#3B82F6`（信息）、深空灰 `#0F172A`（背景）、数据绿 `#10B981`（正常）、预警红 `#EF4444`（异常）。
- **字体**：中文优先使用 "PingFang SC" / "Microsoft YaHei"，数字指标使用等宽字体 "DIN Alternate" 或 "Roboto Mono" 增强科技感。

---

## 七、 系统交互时序图（Mermaid）

```mermaid
sequenceDiagram
    autonumber
    actor U as 用户(学生/宿管/领导)
    participant C as 前端 Agent UI<br/>(Vue3 + Tailwind)
    participant B as 后端服务<br/>(Node.js + LangChain)
    participant V as 向量数据库<br/>(ChromaDB)
    participant L as 大模型 API<br/>(Qwen / DeepSeek)
    participant D as 业务数据库<br/>(SQLite)

    %% 场景一：规章制度 RAG 问答
    rect rgb(240, 248, 255)
    Note over U,D: 【场景一】规章制度问答
    U->>C: "宿舍可以用电吹风吗？"
    C->>B: POST /api/chat {message, userRole: "student"}
    B->>B: 意图分类器识别：regulation_query
    
    B->>V: query_regulation("宿舍 电吹风 使用", top_k=3)
    V-->>B: 返回文档片段<br/>[来源:《安全用电手册》-2.4]
    
    B->>L: 构造Prompt(System+文档片段+用户问题)
    L-->>B: 流式生成："可以使用，但功率不得超800W..."
    
    B-->>C: SSE 推送 {type:"regulation", answer, sources}
    C->>U: 渲染回答卡片 + 底部高亮引用来源
    end

    %% 场景二：动态数据查询
    rect rgb(255, 248, 240)
    Note over U,D: 【场景二】动态数据查询
    U->>C: "我上周的报修进度如何？"
    C->>B: POST /api/chat {message, userId: "2023001"}
    B->>B: 意图分类器识别：dynamic_query → 选定工具 query_repair_status
    
    B->>D: SQL查询 repairs表<br/>WHERE student_id='2023001' AND date>='2026-06-03'
    D-->>B: 返回工单记录<br/>[{id:102, status:"处理中", type:"灯具"}]
    
    B->>L: 构造Prompt(工单数据 + "请用自然语言总结进度")
    L-->>B: 生成："您上周的灯具报修（单号102）正在处理中，预计明日完工。"
    
    B-->>C: SSE 推送 {type:"dynamic", answer, data}
    C->>U: 渲染工单卡片(单号/状态/类型)<br/>支持下钻查看详情
    end

    %% 场景三：大屏数据流
    rect rgb(240, 255, 240)
    Note over U,D: 【场景三】大屏实时数据推送
    U->>C: 语音/点击"打开数据大屏"
    C->>C: 切换全屏 Dashboard 视图
    
    loop 每30秒 Mock 轮询
        C->>B: GET /api/dashboard/metrics
        B->>D: 聚合查询各指标统计
        D-->>B: 返回聚合结果
        B-->>C: WebSocket 推送更新
        C->>U: ECharts 图表动态刷新 + 数字滚动动画
    end
    end
```

---

## 八、 高层产品架构图（Mermaid）

```mermaid
graph TB
    subgraph 应用展现层 [应用展现层 - Agent 沉浸式 UI + 经典管理后台]
        A[Agent 对话交互中心<br/>Vue3 + Tailwind CSS]
        A2[经典管理后台<br/>Vue3 + Element Plus<br/>表格/表单/导航]
        B[数据可视化大屏<br/>ECharts + WebSocket]
        C[事务操作卡片层<br/>报修 / 查寝 / 请假 / 审批]
    end

    subgraph 业务逻辑层 [业务逻辑层]
        D[身份认证与权限控制<br/>JWT + 角色路由]
        E[工单状态机引擎<br/>待处理 → 处理中 → 已完成]
        F[Mock 数据生成器<br/>查寝规则引擎 + 随机模拟]
        G[实时推送服务<br/>Socket.io / SSE]
        H[模式切换与路由同步服务]
    end

    subgraph Agent编排层 [Agent 编排与 Prompt 路由层]
        I[意图分类器<br/>Regulation | Dynamic | Action | Dashboard]
        J[RAG 检索链<br/>文档切片 + ChromaDB 向量检索]
        K[工具调用代理<br/>Tool Agent<br/>query_repair / query_attendance<br/>query_leave / create_ticket]
        L[Prompt 模板引擎<br/>System Prompt + 上下文会话管理]
        M[引用溯源格式化器<br/>强制附加原文出处]
    end

    subgraph 基础设施层 [基础模型与基础设施层]
        N[大模型 API<br/>通义千问 Qwen / DeepSeek]
        O[向量数据库<br/>ChromaDB 本地实例]
        P[业务数据库<br/>SQLite / PostgreSQL]
        Q[制度文档存储<br/>Markdown / PDF 知识库]
    end

    A --> D
    A --> I
    A2 --> D
    A2 --> H
    B --> G
    C --> E

    I --> J
    I --> K
    I --> L
    J --> O
    J --> Q
    K --> E
    K --> P
    L --> N
    M --> A

    E --> P
    F --> P
    G --> B
    H --> A
    H --> A2
```

---

## 📂 九、 项目功能解构与目录推荐

```text
sdms-ai-agent-platform/
├── frontend/                          # 前端：Agent 沉浸式 UI + 经典后台
│   ├── public/
│   │   └── docs/                      # 静态知识库文档（用于演示原文弹窗）
│   ├── src/
│   │   ├── components/
│   │   │   ├── AgentChat/             # 核心对话面板（Agent 模式）
│   │   │   │   ├── ChatInput.vue      # 底部玻璃拟态输入框
│   │   │   │   ├── ChatBubble.vue     # 消息气泡（用户/AI）
│   │   │   │   └── TypingCursor.vue   # 流式输出光标动效
│   │   │   ├── DataCard/              # 业务卡片组件（Agent 模式）
│   │   │   │   ├── RepairCard.vue
│   │   │   │   ├── AttendanceCard.vue
│   │   │   │   └── RegulationCard.vue # 带引用出处的规章卡片
│   │   │   ├── DataScreen/            # 数据可视化大屏
│   │   │   │   ├── MetricHUD.vue      # 顶部指标 HUD
│   │   │   │   ├── AlertWall.vue      # 安全预警滚动墙
│   │   │   │   └── BuildingHeatmap.vue# 楼栋入驻率热力图
│   │   │   ├── CommandPalette/        # 快捷指令面板（Cmd+K）
│   │   │   ├── ClassicLayout/         # 经典管理模式组件
│   │   │   │   ├── Sidebar.vue        # 左侧导航栏
│   │   │   │   ├── TopHeader.vue      # 顶部栏（含模式切换）
│   │   │   │   ├── DataTable.vue      # 规范表格封装
│   │   │   │   └── StandardForm.vue   # 规范表单封装
│   │   │   └── ModeSwitch/            # 模式切换开关组件
│   │   ├── views/
│   │   │   ├── agent/                 # Agent 模式页面
│   │   │   │   ├── AgentCenter.vue    # Agent 主控台（默认路由 /）
│   │   │   │   └── Dashboard.vue      # 全屏数据大屏（/dashboard）
│   │   │   └── classic/               # 经典模式页面
│   │   │       ├── ClassicHome.vue    # 经典后台首页（/classic）
│   │   │       ├── RepairManage.vue   # 工单管理
│   │   │       ├── AttendanceManage.vue # 查寝管理
│   │   │       ├── LeaveManage.vue    # 请假管理
│   │   │       └── BuildingManage.vue # 房源管理
│   │   ├── stores/                    # Pinia 状态管理
│   │   │   ├── chatStore.js           # 多轮会话状态
│   │   │   ├── screenStore.js         # 大屏实时数据
│   │   │   ├── authStore.js           # 用户角色与权限
│   │   │   └── layoutStore.js         # 当前模式（agent/classic）
│   │   ├── composables/               # 可复用逻辑
│   │   │   ├── useStreamingChat.js    # SSE 流式请求封装
│   │   │   ├── useWebSocket.js        # WebSocket 连接管理
│   │   │   └── useIntentParser.js     # 前端轻量意图预判（优化体验）
│   │   └── api/                       # 后端接口定义
│   │       ├── chat.js
│   │       ├── dashboard.js
│   │       ├── tickets.js
│   │       └── leaves.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                           # 后端服务
│   ├── src/
│   │   ├── config/
│   │   │   └── index.js               # 大模型 API Key / 数据库配置
│   │   ├── routes/
│   │   │   ├── chat.js                # /api/chat (SSE 主路由)
│   │   │   ├── dashboard.js           # /api/dashboard/*
│   │   │   ├── tickets.js             # /api/tickets/*
│   │   │   └── leaves.js              # /api/leaves/*
│   │   ├── services/
│   │   │   ├── agentService.js        # LangChain Agent 编排核心
│   │   │   ├── ragService.js          # ChromaDB 向量检索封装
│   │   │   ├── mockGenerator.js       # Mock 数据生成与一致性校验
│   │   │   └── dashboardService.js    # 大屏指标聚合计算
│   │   ├── tools/                     # Agent 可调用的工具集
│   │   │   ├── queryRegulation.js
│   │   │   ├── queryRepair.js
│   │   │   ├── queryAttendance.js
│   │   │   ├── queryLeave.js
│   │   │   └── createRepairTicket.js
│   │   ├── models/                    # Sequelize / ORM 数据模型
│   │   │   ├── Student.js
│   │   │   ├── RepairTicket.js
│   │   │   ├── AttendanceRecord.js
│   │   │   ├── LeaveRequest.js
│   │   │   └── BuildingRoom.js
│   │   ├── db/
│   │   │   ├── sqlite.db              # 数据库文件（内网单文件部署）
│   │   │   └── seed.js                # 初始化脚本：1000学生+4栋楼+Mock工单
│   │   └── app.js                     # Express 主入口
│   └── package.json
│
├── knowledge-base/                    # 知识库（制度文档源文件）
│   ├── 学生宿舍管理条例.md
│   ├── 请假与外出管理办法.md
│   ├── 安全用电与消防手册.md
│   └── 宿舍调宿实施细则.md
│
├── scripts/                           # 辅助脚本
│   ├── init-chroma.js                 # 初始化向量库 + 文档切片 Embedding
│   └── generate-mock.js               # 批量生成 Mock 数据
│
└── docker-compose.yml                 # 可选：一键启动 ChromaDB + 后端
```

---

## 十、 验证与迭代：工程落地风险预警

本 PRD 已进入阶段四。在正式编码前，作为导师我必须向您指出两个**最可能导致演示翻车**的工程风险：

### 风险 1：Agent 多轮对话上下文超限与状态丢失
- **问题**：当用户在查寝场景下进行多轮追问（"今晚谁没回？" → "3号楼呢？" → "小李为什么没回？"）时，完整的对话历史 + RAG 检索结果 + 工具返回的 JSON 数据很容易突破大模型 4k/8k 的上下文限制，导致早期指令（如"必须附带引用来源"）被模型遗忘。
- **缓解方案**：引入**滑动窗口上下文管理**（仅保留最近 4 轮对话），或选用长上下文模型（如 Qwen 128k）；同时，System Prompt 中的"硬性规则"应放在每轮请求的最末尾（最近位置），降低被截断的概率。

### 风险 2：纯 Mock 数据的一致性与演示可信度
- **问题**：您选择了方案 A（纯 Mock 查寝数据）。若 Mock 生成器没有植入基础业务规则，会出现"大屏显示今日请假 5 人，但查寝未归名单里仍有这 5 人"的数据矛盾，在领导演示时极其致命。
- **缓解方案**：在 `mockGenerator.js` 中强制植入一致性校验规则：
  1. `leave_status = approved` 的学生，当晚 `attendance.status` 必须为 `exempted`（免查），不可为 `absent`（未归）。
  2. `repair_status = completed` 的工单，其 `updated_at` 必须晚于 `created_at`。
  3. 大屏总指标必须经过同一数据源聚合，禁止独立随机生成。

---

## 十一、 待确定事项（TBD）

| 序号 | 事项 | 状态 | 影响范围 |
|------|------|------|----------|
| 1 | 大模型 API 最终选型（Qwen / DeepSeek / 其他）及 API Key 申请 | ⚠️ TBD | 后端配置与成本估算 |
| 2 | 经典管理模式的具体菜单结构与权限粒度（是否需要分角色隐藏菜单） | ⚠️ TBD | 前端路由与权限控制 |
| 3 | 知识库文档最终清单与格式（Markdown / PDF / Word） | ⚠️ TBD | RAG 初始化与文档切片 |

---

> **PRD 状态**：已定稿，待开发启动。
>
> **下一步建议**：确认 TBD 事项（尤其是大模型 API 选型），随后即可进入技术选型确认与工程初始化阶段。
