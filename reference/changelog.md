# 更新历史

各组件的详细版本记录见仓库 Releases：

- **tokenswitch-client**（Client）：[Releases](https://github.com/Xiechengqi/tokenswitch-client/releases)
- **tokenswitch-router**（Router + 两个市场）：[Releases](https://github.com/Xiechengqi/tokenswitch-router/releases)

本页只记录**会改变使用方式**的系统级变更。

## 重大变更

### 2026-12：项目更名为 TokenSwitch

两个仓库与全部运行时标识统一改用 TokenSwitch 名称，**不保留旧名兼容**，需要按新名称重新部署：

| 旧 | 新 |
| --- | --- |
| `cc-switch-server` 仓库 / 二进制 / systemd unit | `tokenswitch-client` |
| `cc-switch-router` 仓库 / 二进制 / systemd unit | `tokenswitch-router` |
| 环境变量 `CC_SWITCH_ROUTER_*` | `TOKENSWITCH_ROUTER_*` |
| 环境变量 `CC_SWITCH_SERVER_*` / `CC_SWITCH_*` | `TOKENSWITCH_CLIENT_*` / `TOKENSWITCH_*` |
| 数据目录 `$HOME/.cc-switch-router` | `$HOME/.tokenswitch-router` |
| 请求头 `x-cc-switch-*` | `x-tokenswitch-*` |

**影响**：旧名的 Client 和 Router 不能互通，两端要一起换成新版本。

### 2026-10：付费改走平台钱包

- 每个 Router 用户一个 **USD 平台钱包**，Share Market、Client Market 和所有供应商共用；整数复式账本，USD 是唯一记账货币
- 充值：Router Owner 配置的内置支付渠道（首个为 DujiaoPay，链上加密货币付款），新渠道先灰度、首笔核实到账后才对所有人开放；到账金额 1–1,000 USD，另付维护费（默认 5%，Owner 可在 0–100% 调整）；只有网关认证查单并核对链上回执后才入账
- 余额不能提现、不支持自助退款；可以用邮箱验证码免费转给同一 Router 上已验证的用户（默认单笔、每 UTC 日各 5,000 USD）
- 供应商可以把已成熟的净收入 1:1 转入自己的平台钱包：不收费、不可撤回，转入后不能再提现
- 新的付费拼车位和付费主机按**日历月**计价：报价不冻结，确认后冻结，授权下发 / 开通成功才扣款；付费拼车位默认 12 小时健康服务时长 + 100 万 Token 试用（可按位子调整），付费主机试用 12 小时；试用不扣钱；可选自动续费
- 月租按服务可用时间结算：可用的时段计入供应商收入，Router 观测到不可用的时段和提前结束剩下的部分退回买家钱包
- 余额不足 → 服务暂停，第 5 天提醒，默认第 7 天终止；不透支、不记欠款
- 供应商收入只来自已履约的服务：平台服务费默认 10%（上调 7 天后生效、下调立即生效），净收入沉淀 7 天后申请 USDT（TRON）提现，由 Router Owner 审核后线下转账
- 服务争议：退款回到买家钱包，争议期间冻结相关供应商收入
- USD/CNY 改为每 15 分钟从 api.exchangerate.fun 获取；`TOKENSWITCH_ROUTER_MARKET_USD_CNY_RATE` 只是还没成功获取过时的回退值，不再能在 Settings 修改
- 新增环境变量：`TOKENSWITCH_ROUTER_MARKET_PAYMENT_MASTER_KEYS` / `TOKENSWITCH_ROUTER_MARKET_PAYMENT_MASTER_KEY`、`TOKENSWITCH_ROUTER_MARKET_SUSPENDED_TERMINATE_DAYS`
- 新页面：`/account/wallet/`（平台余额）、`/account/earnings/`（收入与提现）、`/account/provider-settings/`（Provider 设置）、`/wallet-checkout/`（站内付款页）；旧的 `/account/billing`、`/account/payments`、`/account/market-access`、`/account/market-readiness` 自动跳转

**影响**：平台钱包由每个 Router 的 Owner 单独启用 —— 先在影子模式完成真实商户收款验收，再经 Owner 接口批准切换，单向不可回退。启用后旧的供应商直收写接口（账单、收款资料、币安自动到账、供应商授信）返回 `410 Gone`，在另一种模式下发布的付费挂牌要重新发布。按天计价只为已有挂牌和合同保留。

### 交易模型：从 token 计量改为拼车位

- 独立 Token Market 服务完全下线，`/v1/markets*`、`/v1/market/*`、`/_market/proxy/*` 统一返回 **`410 Gone`**
- 旧表经 migration 19 归档校验、migration 21 二次校验后**物理删除**，只留一份不含身份信息的聚合 retirement receipt
- 替代：Router 内建 Share Market，按**拼车位**售卖，每位一个每日 USD 价格（2026-10 起新挂牌改为每月价格）

**影响**：市场签发的 `sk-...` key 全部失效。改用 Router 用户 API Token（`/account/api-keys`，scope `share:invoke`）。

### 账务：从抽成 + 提现改为线下结算

> 已被上面的「2026-10：付费改走平台钱包」取代，以下是当时的变更记录。

- 移除 10% + 5% 平台抽成、Gate.io 自动提现和 `ledger` 五个余额字段
- 替代：按「买家 × 供应商」聚合的 **USD 赊账账户**，Share Market 与 Client Market 共用一本
- 平台不经手资金：买家线下付款并声明，供应商确认到账
- 前 12 小时**健康服务时长**免费；只对 Router 观测到健康的时间段计费
- 默认汇率 1 USD : 7 CNY，开票时冻结进发票；**CNY 不参与记账**

**影响**（当时）：不再有充值和余额。租用前请确认自己接受线下结算。

### 客户端：从 Tauri 桌面应用改为 Rust 单二进制

- Tauri 桌面应用不再是客户端角色，仅保留为 **Provider 预设的审计基线**
- 替代：`tokenswitch-client` —— 无桌面依赖，单二进制 + 内嵌 Web 管理界面，默认 `:15721`
- 新增：Server-native OAuth、Share / Client 隧道、多租户 Share、远程用量同步

**影响**：不再提供 Claude Code 热切换，改 provider 后需重启 CLI。

### Share Contract v2

只保留四个字段：`freeAccess`、`userGrants`、`tokenLimit` / `parallelLimit`。

以下 v1 字段**出现即拒绝**（camelCase 与 snake_case 双向 fail-closed）：

```text
acl · forSale · officialPricePercent · forSaleOfficialPricePercentByApp
sharedWithEmails · marketAccessMode · accessByApp · appSettings
```

旧数据只在**持久化迁移边界**识别一次（Client 加载旧 `shares.json`、Router migration 20），不是运行时兼容层。迁移时旧 `forSale=Free` → 公开免费，旧 `forSale=Yes` **一律收窄为私有**。

**影响**：任何直接构造 Share 配置的脚本都需要改写。

### `freeAccess` 与市场挂售严格互斥

由业务事务 + 数据库触发器**双向**强制。候选列表过滤掉免费 Share；一个尚未生效的「改为免费」控制面编辑也会挡住创建或重开挂售。

### 服务期限的语义收紧

- 从**授权首次在 Client 上生效**的那一刻起算：Router 下发相对期限，Client 写入绝对到期时间，Router 核对后冻结进 Subscription
- 授权下发前的等待**不消耗**期限，计费暂停**不延长**，到期**不恢复**服务
- 付费定期位到期立即终结计费合同并走安全吊销流程
- **吊销失败时该位不会提前回到可售状态**

（2026-10 起新的付费位按日历月续、没有固定期限，固定期限只剩免费位使用。）

### 请求体上限改为三档协商

普通 10 MB / 媒体 32 MB / 图片 48 MB（旧值：2 MiB / 32 MiB / 48 MiB）。Router 在每个请求上声明上限，Client 取 `min(本地, 声明)`。新版 Client 本地默认已是范围上限。

超限在占用 Share 并发**之前**返回 413。

### Router 不再管理 Client 进程生命周期

`install-client.sh` 安装的 systemd unit 是 `Restart=no` 且不 enable；OpenRC 不配 respawn；无 service manager 时只跑 `nohup`。

首次开通之后 Router 只记录状态、发心跳与告警。**Client 进程存活归 Client 所有者。**

### 用量口径

Client 侧用量只统计 **Token / 状态 / 延迟**，不计算成本或 USD 金额，也不保存市场用户、价格或账本。金额只在 Router 侧（现在是平台钱包）。

### 显式绑定，不做故障转移

Managed OAuth Provider Bundle 必须显式绑定账号。请求**不**按占用、quota、cooldown、并发或错误切换账号；首个 401 只在原账号强刷一次并重放。

## 兼容性

| 面 | 策略 |
| --- | --- |
| 数据库 | Router 版本间自动迁移（libSQL / Turso 同样适用） |
| Client 存储 | 启动时按持久化迁移边界一次性升级，失败则启动失败 |
| 反代协议 | Anthropic / OpenAI / Gemini 兼容协议保持稳定 |
| v1 Share 字段 | 不兼容，fail-closed |
| 旧 Market 端点 | 不兼容，`410 Gone` |
| 供应商直收写接口（账单、收款资料、币安自动到账、供应商授信） | 平台钱包启用前仍是付费拼车位的资金轨道；启用后 `410 Gone`，只用来了结已有义务 |
| 平台钱包启用 | 单向，不可回退到旧模式 |

## 文档站本身

文档更新走 GitHub commits，每页底部「编辑此页」可看该页历史。

## 延伸阅读

- [已下线功能](/reference/retired) —— 每一项的完整前后对照
- [相关链接](/reference/links)
