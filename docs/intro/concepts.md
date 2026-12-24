# 关键概念

按你会遇到的顺序排列。

## Installation

一个 `tokenswitch-client` 实例在 Router 上的注册身份。Client 首次启动并填入 Router API base 后完成 `register → owner bind → client tunnel claim`，此后这台机器就有了稳定的 installation 身份和一个可选的 client 子域名。

## Client tunnel / Share tunnel

Client 用 SSH 反向端口转发主动连出到 Router，Router 不需要能直接访问 Client。

- **client tunnel** 承载管理面：Router 的 Clients 页可以经它打开 Client 自己的 Web 界面
- **share tunnel** 承载数据面：买家的推理请求经它下发到 Client

## Provider（供应商）

一份上游接入配置：接口地址、协议类型、模型映射。分 Claude / Codex / Gemini 三类 app。Provider 本身不含可用凭据。

注意这个词有两个含义，文档里会区分：

- **Upstream Provider**：上游模型服务（Anthropic、OpenAI、Google 等）
- **Market Provider**：市场里取得收入的供应商主体

## Account（账号）

绑在 Provider 上的一份具体凭据：API key，或一次 OAuth 登录得到的 token 组。账号凭据在 Client 本地用 XChaCha20-Poly1305 加密存储，**永远不会上传到 Router**。

## Share

一个可以被外部调用的入口。Share 绑定一个或多个账号，Router 给它分配一个子域名，构成 **Share URL**。

Share 的访问契约只有三件事：

- `freeAccess` —— 是否公开。**默认 false，即私有**
- `userGrants` —— 按用户的授权条目
- `tokenLimit` / `parallelLimit` —— 限额

早期版本的 `acl`、`forSale`、`sharedWithEmails`、`marketAccessMode` 等字段已全部废弃，出现即拒绝（fail-closed）。

## Share descriptor

Router 侧对某个 Share 的描述记录：子域名、状态、限额、准入策略。Router 靠它在收到请求时定位目标 Client 和目标 Share，但它不包含任何上游凭据。

## Pending share edit

Router 需要修改 Client 上的 Share 状态时（例如租用成功后新增一条授权），不会直接写 Client，而是挂一条待处理编辑，由 Client 拉取、应用、回执。

由 `routerShareMarket` 管理的授权条目对 Share Owner 是只读的：普通 Share 编辑不能修改或删除它们。

## Token Market（按量交易）

买家选模型和来源，使用网页体验或专用 Key 按实际用量付费。卖家给 `token@<Router 规范域名>` 的授权是 `userGrants` 中的特殊角色，允许本站签名订单共用一份额度和并发。它不提供普通用户登录或直接调用权限。

标准来源按「模型 ID × 来源」接收。自定义 Responses 需要站点 Owner 逐张核验并定价。授权、[准入](/token-market/admission)与[当前能否接单](/token-market/selling)分别检查。

## Listing（挂售）与拼车位（Seat）

**Listing** 是一个 Share 在 Share Market 上的挂牌。一个挂牌下最多 **20 个拼车位**。

每个拼车位是独立售卖单元，各自有：

- Token 或美元等值用量额度（都不设 = 不限额）与并发限额
- 每月价格（USD；留空 = 免费位，不经过钱包）
- 付费位：试用时间与和额度单位一致的试用预算，之后按日历月续
- 免费位：服务期限 1–365 天固定期限，或无固定期限

公开免费与拼车挂牌互斥。已授权 Token 市场的 Share 要先停止按量挂售才可用于拼车。

## Subscription（租用关系）

买家占用某个拼车位后形成的关系。

付费位按日历月续，没有固定到期时间。免费位的固定期限从**授权首次在 Owner 机器上生效时**起算：Router 只下发相对期限，Client 写入绝对到期时间，Router 核对后冻结到 Subscription；计费暂停**不顺延**到期时间，到期即停，不自动恢复。

## 用量额度与重置周期

额度可以是 Token 数量，也可以是按模型 API 标价折算的美元等值；二者互斥。美元等值只是使用资格，不是钱包余额。只有设置了用量额度才谈得上重置周期，可选：累计不重置 / 每天 / 自然周 / 每 7 天 / 自然月 / 每 30 天。

重置周期和服务期限是两件独立的事：一个 30 天期限的位子可以配「每天重置」，也可以配「累计不重置」。

## 平台钱包（Platform wallet）

每个 Router 用户一个 USD 钱包，**Token Market、Share Market 和 Client Market 在本站共用**。

- 充值走 Router 内置的加密货币支付渠道，充值时另付维护费（默认 5%）
- 租用先报价（不冻结），确认后冻结所需金额，授权下发或租户工作区开通成功才扣款
- 余额**不能提现**，但可以免费转给同一 Router 上的其他用户；高风险转账用登录密码确认，不使用交易邮箱验证码
- 新付费发布、报价和购买统一使用平台钱包；`disabled / shadow / enabled` 只控制官方充值入口开放范围，不恢复旧的供应商直收轨道

见[租用计费](/share-market/billing)与[按量计费](/token-market/billing)。

## 试用与月租

- 付费拼车位初始默认先有 **12 小时健康服务时长**的试用；Token 位试用预算初始默认 100 万 Token，美元等值位初始默认 1 美元等值，Owner 可按位子调。付费 Client 试用时长由上架配置决定，范围 0–720 小时。试用不扣钱
- 试用结束扣第一个月，之后可选自动续费
- 本月的钱按服务时间逐段结算：可用的时段计入供应商收入，Router 观测到不可用的时段退回买家钱包
- 余额不足 → 服务暂停（不透支、不记欠款），默认第 7 天终止

## 供应商收入与余额

- 收入只来自已履约、并有买家扣款支撑的服务
- 平台服务费默认 10%，从已履约收入里扣
- 净收入沉淀 7 天后自动计入供应商的平台余额。余额可消费、转账或发行卡密，不能外部提现

见 [收入与余额](/provider/billing)。

## 汇率

**记账货币始终是 USD**。人民币只是近似显示：Router 每 15 分钟从外部源获取一次 USD/CNY。

## Ingress context

Router 下发请求给 Client 时随附的一段签名上下文，标明这是哪个 Share、哪个用户、哪次请求。Client 侧验签，并采用**非对称新鲜度窗口**：接受最多 30 秒前签发、最多 5 秒未来签发的上下文。

验签失败返回空正文 `401`，诊断只走内部响应头，不外泄给调用方。Router 必须在转发前剥离这些内部头，防止外部伪造。

## Client Market 租约

Client Market 出租在线 Client 的服务能力和网络出口，不出租 SSH 主机。卖家上架已在线且支持独占管理的 Client；买家成交后得到隔离工作区。租约常见状态是 `starting`、`active`、`ending`、`cleaning` 和已释放。清理回执核对完成前，设备不能重新出租。

## 区域（Region）

一个区域对应一套独立部署的 Router，拥有自己的用户、Share 和钱包。Router 页脚的区域菜单显示本站和最近验证可用的邻居。

## 延伸阅读

- [架构](/intro/architecture)
- [角色与入门路径](/intro/roles)
- [名词表](/reference/glossary)
- [已下线功能](/reference/retired) — 如果你在旧文档里见过本页没提到的词
