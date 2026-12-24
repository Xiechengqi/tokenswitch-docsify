# 已下线功能

如果你读过旧文档、旧 README 或旧的博客帖子，这一页告诉你哪些东西已经不存在了。

## 独立 Token Market 服务

**状态：完全下线。**

早期系统是四个组件：Tauri 桌面客户端 + Router + Token Market + Share Market。Token Market 是一个独立服务，卖 API key、管理余额、按 token 计价结算。

现在：

- 旧注册与代理接口（如 `/v1/markets`、`/v1/market/shares`、`/_market/proxy/*`）返回 **`410 Gone`**。`GET /v1/market/config` 仍提供本站汇率配置
- 不会创建旧 Market session、host 或 proxy
- Router migration 19 把旧表复制到临时只读 archive 并校验；migration 21 再次校验后**物理删除**全部旧 live/archive 表，只留一份不含身份信息的聚合 retirement receipt

现在按模型用量购买，请从主站 `/token-market/` 进入[站内 Token Market](/token-market/quickstart)。它使用本站钱包和新的专用 Key。想租固定拼车位可选 [Share Market](/share-market/quickstart)。

## 旧 Token Market 的抽成与 Gate.io 提现

**状态：完全下线。**

旧模型：平台抽 10% + 5%，供应商通过 Gate.io 提现，系统维护一本 `ledger`（`user_cash` / `user_reserved` / `client_payable` / `payout_reserved` / `fee_revenue`）。这些表随 Token Market 一起被物理删除。

**替代**：先被下面的「供应商直收」取代，现在是 Router 内建的**平台钱包** —— 一套重新设计的账本：买家充值时付维护费（默认 5%），供应商从已履约收入里付平台服务费（默认 10%），供应商净收益沉淀后自动进入平台余额，不再经过 Gate.io，也不再提供外部提现。见 [钱包与计费](/share-market/billing) 和 [收入与余额](/provider/billing)。

## 供应商直收：赊账、预存、账单与线下付款

**状态：完全退役。** 它不再是任何模式下的新购买资金轨道。新的付费发布、报价和购买只使用平台钱包；旧资金表只读归档，运行时代码不再写入。

旧模型（2026-08 的文档里叫「赊账账户」）：

- 按「买家 × 供应商」聚合一本 USD 账：按天计价的付费位走后付费赊账（私有额度 / 公共额度，有限或无限），月租走买家对该供应商的预存
- 按天计价的付费位：前 12 小时健康时长试用，之后按健康服务秒数累计日费；有限额度用到 80% 预警，用满、主动清账或最后一个服务结束时合并出账，并暂停相关服务
- 出账冻结供应商当时的收款方式与联系方式；买家线下付款并声明，供应商确认到账；逾期会限制继续赊账；供应商可以永久关闭赊账关系
- 可选的币安（Binance）自动到账：买家向账单上供应商的币安 UID 转 USDT，Router 用供应商提供的只读 API Key 按唯一精确金额自动识别
- 汇率由运营方手工设置（默认 1 USD : 7 CNY），出账时冻结进账单

现在：

- 新付费发布、报价和购买只接受 `platform_wallet` 资金轨道；旧 `legacy_provider` 报价不能购买，供应商必须重新发布付费挂牌
- `disabled / shadow / enabled` 只是官方充值开放模式：`disabled` 关闭充值，`shadow` 只允许 Router Owner 测试，`enabled` 对公众开放。它不恢复旧的供应商直收轨道，也不阻止已有余额消费、转账或结算
- 旧的账单、收款资料、币安自动到账和供应商授信写接口已经退役；旧资金表只读归档
- Web 界面已经围绕平台钱包：旧的 `/account/billing` 与 `/account/payments` 不再提供；`/account/market-access`、`/account/market-readiness` 跳到 `/account/provider-settings/`
- 新挂牌按日历月计价；按天计价只为已有挂牌和合同保留
- 汇率改为每 15 分钟自动获取，`TOKENSWITCH_ROUTER_MARKET_USD_CNY_RATE` 只是还没成功获取过时的回退值

**替代**：[钱包与计费](/share-market/billing)（买家）和 [收入与余额](/provider/billing)（供应商）。

## 旧独立市场签发的 API Key

**状态：完全下线。**

旧模型：在 Token Market 充值，市场给你签一个 `sk-...` key，用它调用市场端点。

按量调用需新建[市场专用 Key](/token-market/api)。直连 Share 使用 Router 用户 API Token（`/account/api-keys`），一个 Token 走遍你有权访问的所有 Share，scope 是 `share:invoke`。

## Tauri 桌面客户端

**状态：不再是客户端。**

它是一个 Tauri 2 桌面应用，跨平台安装包，用 SQLite 存供应商配置，能一键切换 Claude Code 的 provider。

现在它**只作为 Provider 预设的审计基线**保留 —— 用来核对 Claude / Codex / Gemini 支持哪些供应商类型和协议行为，**不作为代码或界面的同步源**。

Router 侧的兼容代码已经移除。

**替代**：[`tokenswitch-client`](/provider/install) —— 无桌面依赖的 Rust 单二进制，内嵌 Web 管理界面。

顺带说明产品边界的变化：Server **不提供 Claude Code 热切换**，改 provider 后需要重启 CLI 生效。换来的是 Server-native OAuth、隧道、Web 管理面和多租户 Share。

## 独立的 Share Market 仓库

**状态：被内建实现取代。**

Share Market 现在**内建于 Router**，不注册为外部 `router_markets`，不依赖 bearer session。

## Share Contract v1 字段

**状态：全部退役，出现即拒绝。**

以下字段不再属于 active wire、REST、invoke 或 UI 契约：

```text
acl
forSale / for_sale
officialPricePercent / official_price_percent
forSaleOfficialPricePercentByApp / for_sale_official_price_percent_by_app
sharedWithEmails / shared_with_emails
marketAccessMode / market_access_mode
accessByApp / access_by_app
appSettings / app_settings
```

camelCase 和 snake_case 两套写法都 **fail-closed**。它们不会被静默忽略，也不会作为兼容投影输出。

**替代**：[Share Contract v2](/provider/share) —— 只有 `freeAccess` + `userGrants` + `tokenLimit` / `parallelLimit`。

### 一次性迁移

旧数据只在**持久化迁移边界**被识别一次，不是运行时兼容层：

- Client 加载旧 `shares.json` 时：canonical `userGrants` 缺失才从旧 ACL 收集 ShareTo 邮箱；`freeAccess` 缺失时旧 `forSale=Free` 迁为公开免费，**旧 `Yes` 一律收窄为私有**；删除全部退休字段后原子写回并重新解析验证，验证失败则启动失败
- Router migration 20：创建 `shares.free_access` 与 `share_access_policy_version`，安装 Free 与 Share Market entitlement 的双向互斥约束

## 旧 Share 的官方价格比例

**状态：退役。**

旧模型：Share 可以按「官方价格的百分之多少」定价，还能按 app 分别设。

当前[拼车位月租](/provider/pricing)由卖家设定。[按量订单](/token-market/billing)的官方价倍率由 Router 按来源和模型设定，旧 Share 字段不会重新生效。

## `shared_with_emails` 输入框

**状态：退役。**

旧 UI 有一个独立的「授权邮箱」输入框，和配额是分开的两件事。

**替代**：`userGrants` 是授权用户、来源和个人配额的唯一真值，通过「授权用户与配额 / 添加授权用户」统一维护。

## 供应商外部提现与提现地址

**状态：完全退役。**

在平台钱包的过渡阶段，供应商曾需要填写 USDT（TRON）提现地址，收入沉淀后提交提现申请，由 Router Owner 审核并线下转账。该流程已经移除：

- 提现申请、审批、付款登记、提现地址和地址验证码接口返回 `410 PROVIDER_PAYOUTS_RETIRED`
- 手动收益转入余额接口返回 `410 MANUAL_EARNING_CONVERSIONS_RETIRED`
- 发布付费 Share 或 Client 不再要求提现地址或 24 小时冷静期

**替代**：成熟净收益在 7 天沉淀后自动计入同一用户的平台余额。余额可消费、按邮箱转账或发行卡密，不能外部提现。见 [收入与余额](/provider/billing)。

## Gateway 不是它的替代

有一个容易混淆的地方：`/v1/gateways/register`、`/v1/gateway/*` 和 `/_gateway/proxy/*` **存在**，但它不是重生的 Token Market。

它是为未来跨 Router 容量消费者预留的**中性适配层**，用 Ed25519 签名 + timestamp + nonce + body SHA-256 + scope。当前 tenant/seat/grant 契约尚未形成，**普通 Share 的 Gateway inventory / proxy 整体 fail-closed**。

站内按量调用走[专用域名](/token-market/api)，不经过这些 Gateway 接口。

## 对照表

| 旧的 | 新的 |
| --- | --- |
| Tauri 桌面应用 | `tokenswitch-client`（Rust 单二进制 + Web UI） |
| 独立 Token Market 服务 | [站内按量市场](/token-market/quickstart)或拼车市场 |
| 市场签发的 `sk-...` key | 按量使用专用 `tm_live_…`，直连 Share 使用 Router 用户 API Token |
| Token Market 充值 + 余额 + 抽成 + Gate.io 提现 | 平台钱包：充值 + 维护费，平台服务费，成熟收益自动进入封闭余额 |
| USD 赊账 + 线下付款 + 供应商确认（供应商直收） | 平台钱包（新付费商品的唯一资金轨道） |
| 旧独立市场计量计费 | [站内按量计费](/token-market/billing)，拼车位另按月租结算 |
| 按天计价、按健康服务秒数计费 | 按日历月计价（按天只为已有挂牌和合同保留） |
| `for_sale` / `shared_with_emails` / `acl` | `freeAccess` / `userGrants` |
| 旧 Share 官方价格百分比 | 拼车位由卖家定月租，按量市场由 Router 定倍率 |
| `ledger` 五个余额字段 | 平台钱包的 USD 复式账本 |

## 延伸阅读

- [架构](/intro/architecture) — 现在长什么样
- [关键概念](/intro/concepts)
- [更新历史](/reference/changelog)
