# 术语表

按字母 / 拼音排。带 ⚠️ 的是最容易被旧文档误导的概念。

## A–Z

### Client

`tokenswitch-client` 进程。Share Owner 或 Client 租户使用的 Rust 单二进制，持有真正的供应商凭据，通过 SSH 反向隧道接到 Router。

⚠️ 「Client」**不是**指调用方的 CLI。买家不安装任何东西。

### Client Market

Router 内建的在线 Client 市场：卖家出租自己已在线 Client 的服务能力和网络出口，租户得到隔离工作区。它不出售 SSH 主机或 root。见 [Client Market 概览](/client-market/overview)。

### Client tunnel

Client 的管理面隧道，把 Client 的 Web 管理界面暴露成一个 Router 子域。Share tunnel 走数据面，Client tunnel 走管理面，两者独立。

### exclusiveManagement

Client 在签名状态里声明的独占管理能力。Client Market 新上架、新报价与成交都要求它。租期内卖家不能使用该 Client 的业务能力，应用管理权归租户。

### freeAccess

Share Contract v2 的字段之一。`false`（默认）= 私有，只有 `userGrants` 里的人能用；`true` = 公开免费，任何登录用户都能用（黑名单模式）。

⚠️ 与市场挂售**严格互斥**，由业务事务和数据库触发器双向强制。

### Gateway

`/v1/gateways/register`、`/v1/gateway/*`、`/_gateway/proxy/*`。为未来跨 Router 容量消费者预留的中性适配层。

⚠️ 当前 tenant/seat/grant 契约尚未形成，**普通 Share 的 Gateway inventory / proxy 整体 fail-closed**。[站内 Token Market](/token-market/quickstart) 使用独立的按量入口。

### Ingress context

Router 转发给 Client 时附带的签名上下文。用非对称新鲜度窗口：最多接受 30 秒之前签发、5 秒之内的未来。校验失败返回空 body 的 401。

### Installation

一个已注册到 Router 的 Client 实例记录。绑定 Owner 邮箱后才成为「你的」Client。

### Listing（挂售）

一个 Share 或在线 Client 在市场上的售卖条目。Share Listing 下最多 20 个拼车位；Client Listing 对应一台 installation。

### physicalHostLease

Client 声明自己能把自己的实体子域直接交给租户的能力。旧版本 Client 和迁移前的存量租约使用 `rent-` 别名；新成交不会因缺少该能力而自动改用别名。

### Provider

在 Client 里配置的上游供应商。注意有两个含义：

- **Upstream Provider** —— Claude / Codex / Gemini / OpenRouter 等模型供应商配置
- **Market Provider** —— 市场里取得收入的一方

### Router

`tokenswitch-router` 进程。承担公网入口、SSH 隧道、Token Market、Share Market、Client Market、平台钱包和公开面。所有和钱有关的逻辑都只在这里。

### Router Owner ⚠️

`TOKENSWITCH_ROUTER_OWNER_EMAIL` 指定的账号。管理官方充值开放模式、充值渠道、维护费、平台服务费、支付核对和争议。

⚠️ 不要和 **Share Owner**（出 token 的人）混淆。

### Seat（拼车位）

Share Listing 下的一个可售单元。每个位独立配置 Token 或美元等值用量额度、重置周期、并发上限、每月 USD 价格（留空为免费），付费位还有试用参数，免费位可设服务期限。

### Share

Client 上的一个对外服务单元，绑定一组供应商账号，有自己的访问策略和限额。租用方拿到的是一个 Share URL。

### Share Contract v2

当前 Share 配置契约，只有 `freeAccess`、`userGrants`、`tokenLimit`、`parallelLimit`。v1 字段出现即拒绝。见 [创建 Share](/provider/share)。

### Share Market

Router 内建的拼车市场。Share Owner 挂售拼车位，买家租用。

### Subscription（订阅）

买家租下一个拼车位后形成的记录。同时冻结进 Router Subscription 和 Client 侧的授权策略。

### Token Market（按量市场）

Router 按模型和来源报价、调度与结算。卖家通过 `token@<本站规范域名>` 授权。官验表明本站 Owner 逐张核对了指定模型的来源，有明确的有效期。见[供给准入](/token-market/admission)。

### Token 与调用凭据

- **模型 token** —— 计量单位，用于 `tokenLimit` 和用量统计
- **Router 用户 API Token** —— 在 `/account/api-keys` 签发的凭据，scope `share:invoke`
- **Token 市场 API Key** 用于[按量调用](/token-market/api)，以 `tm_live_` 开头，可以从本站钱包扣款

### userGrants

Share Contract v2 里授权用户、来源和个人配额的**唯一真值**。`manager=routerShareMarket` 的授权由 Router 独占写入。

## 中文条目

### 平台钱包

每个 Router 用户一个的 USD 钱包，Token Market、Share Market 和 Client Market 在同站共用，用整数复式账本记账。余额不能提现，可以消费、按邮箱转账或发行卡密。

### 充值维护费

充值时按到账金额另加的费用，默认 **5%**，Router Owner 可在 0–100% 调整。只在充值时收。

### 平台服务费

从供应商已履约收入里扣的分成，默认 **10%**。试用、免费服务、充值和转账不产生服务费。

⚠️ 和充值维护费是两笔独立的钱，不能相加理解成「15% 手续费」。

### 未履约

付费月租扣款后、还没被服务时间覆盖的那部分钱。服务可用的时段逐段转成供应商收入，不可用的时段和提前结束剩下的部分退回买家钱包。

### 收入沉淀

每笔供应商净收入在 `max(买家扣款时间, 履约时间) + 7 天` 后成熟，随后自动计入平台余额。租用服务争议会冻结相关收益。按量订单可单独冻结，提交争议本身不会触发冻结。

### 外部提现 ⚠️

**已退役。** Router 不再提供提现地址、USDT/TRON 出款或人工付款登记。成熟净收益自动进入封闭的平台余额。

### 赊账账户 ⚠️

**旧模型。**按「买家 × 供应商」聚合的 USD 赊账 / 预存账户。该资金轨道已退役；新付费商品只使用平台钱包，旧表只读归档。见 [已下线功能](/reference/retired)。

### 服务期限

免费拼车位 / 免费 Client 租约的固定租期。付费服务按日历月续，没有固定期限。固定期限从授权或工作区首次生效时起算。

### 健康服务时长

Router 观测到服务健康的时间。付费位的试用按它计。状态未知或不可用的时间不算。

### 重置周期

`tokenLimit` 的归零节奏：累计不重置 / 每天 / 自然周 / 每 7 天 / 自然月 / 每 30 天。

### 区域

拥有独立域名的 Router 部署。每个区域单独管理用户、Share 和钱包。

### 租户工作区

Client Market 买家在一个在线 Client 上得到的隔离数据区。包含 Provider、Account、Share、用量、请求审计和聊天记录，不包含 installation 私钥或卖家工作区。退租清理后删除。

## 延伸阅读

- [关键概念](/intro/concepts)
- [已下线功能](/reference/retired)
- [常见问题](/reference/faq)
