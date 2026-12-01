# 术语表

按字母 / 拼音排。带 ⚠️ 的是最容易被旧文档误导的概念。

## A–Z

### Client

`tokenswitch-client` 进程。Share Owner 自己的机器上跑的 Rust 单二进制（内嵌 Web 管理界面），持有真正的供应商凭据，通过 SSH 反向隧道接到 Router。

⚠️ 「Client」**不是**指调用方的 CLI。买家不安装任何东西。见 [角色与入门路径](/intro/roles)。

### Client Market

Router 内建的主机市场：Host Provider 出租一台 Linux 服务器，Router 自动装好 Client，租用方拿到一个已上线的 Client。见 [Client Market 概览](/client-market/overview)。

### Client tunnel

Client 的管理面隧道，把 Client 的 Web 管理界面暴露成一个 Router 子域。Share tunnel 走数据面，Client tunnel 走管理面，两者独立。

### freeAccess

Share Contract v2 的字段之一。`false`（默认）= 私有，只有 `userGrants` 里的人能用；`true` = 公开免费，任何登录用户都能用（黑名单模式）。

⚠️ 与市场挂售**严格互斥**，由业务事务和数据库触发器双向强制。

### Gateway

`/v1/gateways/register`、`/v1/gateway/*`、`/_gateway/proxy/*`。为未来跨 Router 容量消费者预留的中性适配层（Ed25519 + timestamp + nonce + body SHA-256 + scope）。

⚠️ 当前 tenant/seat/grant 契约尚未形成，**普通 Share 的 Gateway inventory / proxy 整体 fail-closed**。它不是第三个交易面，也不是重生的 Token Market。

### Host Provider

在 Client Market 里出租 Linux 主机的一方。

### Ingress context

Router 转发给 Client 时附带的签名上下文（用户邮箱、国家、Share 绑定等）。用**非对称新鲜度窗口**：最多接受 30 秒之前签发、5 秒之内的未来。校验失败返回**空 body 的 401**，诊断信息只走回 Router 的内部响应头。

### Installation

一个已注册到 Router 的 Client 实例记录。绑定 Owner 邮箱后才成为「你的」Client。

### Listing（挂售）

一个 Share 在 Share Market 上的售卖条目。一个 Listing 下最多 20 个拼车位。

### Provider

在 Client 里配置的上游供应商。注意有两个含义：

- **Upstream Provider** —— Claude / Codex / Gemini / OpenRouter 等模型供应商配置
- **Host Provider** —— Client Market 里出租主机的人

上下文不同，本文档尽量写全称。

### Router

`tokenswitch-router` 进程。同时承担 **Router** 与 **Client / Share Market** 两个角色：`:80` HTTP + `:2222` SSH，libSQL 存储，内建交易、平台钱包、公开面。所有和钱有关的逻辑都只在这里。

### Router Owner ⚠️

`TOKENSWITCH_ROUTER_OWNER_EMAIL` 指定的账号（界面上有时叫「站长」）。决定这个 Router 是否启用平台钱包；财务模式、充值渠道、充值维护费、平台服务费和提现付款登记只有它能改。

⚠️ 不要和 **Share Owner**（出 token 的人）混淆。

### Seat（拼车位）

Listing 下的一个可售单元。每个位独立配置 token 上限、重置周期、并发上限、每月 USD 价格（留空为免费），付费位还有试用参数，免费位可设服务期限。见 [定价与服务期限](/provider/pricing)。

### Share

Client 上的一个对外服务单元，绑定一组供应商账号，有自己的访问策略和限额。租用方拿到的是一个 Share URL。

### Share Contract v2

当前的 Share 配置契约，只有四个字段：`freeAccess`、`userGrants`、`tokenLimit`、`parallelLimit`。v1 字段（`acl`、`forSale`、`officialPricePercent`、`sharedWithEmails`、`marketAccessMode`、`accessByApp`、`appSettings`）**出现即拒绝**。见 [创建 Share](/provider/share)。

### Share Market

Router 内建的 token 市场：Share Owner 挂售拼车位，买家租用。见 [挂售拼车位](/provider/listing)。

### Share tunnel

Share 的数据面隧道。Router 把推理请求经它转发到 Client 上对应的 Share 绑定。

### Subscription（订阅）

买家租下一个拼车位后形成的记录。同时冻结进 Router Subscription 和 Client 侧的授权策略。

### Token（两个含义）⚠️

- **模型 token** —— 计量单位，用于 `tokenLimit` 和用量统计
- **Router 用户 API Token** —— 你在 `/account/api-keys` 里签发的凭据，scope `share:invoke`，用来调用 Share URL

本文档中「拼车位的 token 上限」指前者，「API Token」指后者。

### usageRebase

Share 用量的基线偏移，由 **Client 存储**并通过 descriptor 下发。Router 没有编辑权。

### userGrants

Share Contract v2 里授权用户、来源和个人配额的**唯一真值**。`manager=routerShareMarket` 的授权由 Router 独占写入，前端只读，Server 与 Router 后端都拒绝 Owner 伪造 / 修改 / 删除。

## 中文条目

### 拼车位

见 [Seat](#seat拼车位)。

### 平台钱包

每个 Router 用户一个的 USD 钱包，Share Market、Client Market 和所有供应商**共用**，用整数复式账本记账。余额不能提现，可以免费转给同一 Router 上已验证的用户。由该 Router 的 Owner 单独启用。见 [钱包与计费](/share-market/billing)。

### 充值维护费

充值时按到账金额另加的费用，默认 **5%**，Router Owner 可在 0–100% 调整。只在充值时收，消费、续费和转账不收。

### 平台服务费

从供应商**已履约收入**里扣的分成，默认 **10%**，Router Owner 可调；上调保存 7 天后生效，下调立即生效。试用、免费服务、充值和转账不产生服务费。见 [收入与提现](/provider/billing)。

⚠️ 和充值维护费是两笔独立的钱，不能相加理解成「15% 手续费」。

### 未履约

付费月租扣款后、还没被服务时间覆盖的那部分钱。服务可用的时段逐段转成供应商收入，不可用的时段和提前结束剩下的部分退回买家钱包。

### 收入沉淀

每笔供应商收入在 `max(买家扣款时间, 履约时间) + 7 天` 后才可提现。月租随履约逐段解锁，不是整月一次性解锁。争议中的收入会被冻结。

### 提现

供应商把可提现收入转成 USDT（TRON）：单笔 1–5,000 USD，同时最多 3 笔未完成。Router Owner 审核后线下转账并登记链上交易 ID；Router 不持有出款私钥，不会自动打款。

### 收益转入余额

供应商把已沉淀完成、未冻结、未分配提现的净收入 1:1 转入自己的平台钱包。不收手续费、不可撤回；转入后就是普通消费余额，不能再提现。Router Owner 可单独暂停新的转入。

### 赊账账户 ⚠️

**旧模型。**按「买家 × 供应商」聚合的 USD 赊账 / 预存账户。Router 启用平台钱包之前，付费拼车位仍按这条轨道结算；启用之后，相关写操作返回 `410 Gone`，它只用来了结已有的账。见 [已下线功能](/reference/retired)。

### 服务期限

免费拼车位 / 免费主机的固定租期（1–365 天，或不设期限）。付费位按日历月续，没有固定期限。

⚠️ **从授权首次在 Client 上生效的那一刻起算**（主机从开通成功起算）。授权下发前的等待不消耗期限，计费暂停不延长，到期不恢复服务。与重置周期是**两件独立的事**。

### 健康服务时长

Router 观测到服务健康的时间。付费位的**试用**按它计（默认 12 小时），状态未知或不可用的时间不算。旧的按天计价位子也按它计费。

### 重置周期

`tokenLimit` 的归零节奏：累计不重置 / 每天 / 自然周 / 每 7 天 / 自然月 / 每 30 天。留空上限（即不限量）时周期归一化为「累计」，UI 不再显示选择器。

### 区域

四个**独立域名**的独立部署：

| 区域 | 域名 |
| --- | --- |
| 日本 | `jptokenswitch.cc` |
| 新加坡 | `sgptokenswitch.cc` |
| 香港 | `hktokenswitch.cc` |
| 美国 | `ustokenswitch.cc` |

⚠️ 它们**不是** `tokenswitch.cc` 的子域名。用户、Share、钱包都不跨区域。

### 主机状态机

Client Market 主机的生命周期：`idle → locked → allocated → draining → idle`，另有 `unreachable` / `abnormal` / `disabled` / `reserved`（报价锁定期）。见 [Client Market 概览](/client-market/overview)。

## 延伸阅读

- [关键概念](/intro/concepts) —— 同样的东西，带上下文的讲法
- [已下线功能](/reference/retired)
- [常见问题](/reference/faq)
