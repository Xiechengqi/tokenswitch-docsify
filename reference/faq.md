# 常见问题

## 通用

### 我是买家，需要装什么吗？

不需要安装 Client。按量调用可以[在模型广场付费体验](/token-market/quickstart)，或用专用 Key 调用已开放的 API。长期使用同一个 Share 可[租拼车位](/share-market/quickstart)。

### 各区域有什么区别？

每个区域独立部署 Router，使用自己的域名。可在 Router 页脚的区域菜单中切换，也可以查看[官网网络页](https://tokenswitch.org/zh/network/)。

用户、Share、钱包余额**都不跨区域**。在日本注册的账号在新加坡不存在。选离你和你想租的 Share 都近的那个。

### 平台收多少钱？

两笔，互相独立：

- **充值维护费**：买家充值时按到账金额另付，默认 5%
- **平台服务费**：从供应商**已履约收入**里扣，默认 10%

消费、续费和余额转账不再另收费；平台余额不能外部提现。两项费率由各 Router 的 Owner 设置，以页面显示为准。见 [钱包与计费](/share-market/billing) 和 [收入与余额](/provider/billing)。

### 汇率是多少？

**所有账目都是 USD。** 人民币只是近似显示：Router 每 15 分钟从 api.exchangerate.fun 获取一次 USD/CNY，汇率不够新时只显示 USD。`TOKENSWITCH_ROUTER_MARKET_USD_CNY_RATE` 只是还没成功获取过时的回退值，不能在 Settings 里改。

## 按量市场

### 能用普通 Share 的 API Token 扣款吗？

不能。按量 API 使用同一站点签发的 `tm_live_…`，地址和 Key 都从「Token 市场 → API Key」复制。网页体验使用登录会话，同样按量收费。见[接入示例](/token-market/api)。

### 为什么同一模型有几个价格？

模型可能来自多个供应商。页面按来源分别报价。网页体验固定所选报价，Key 可限制来源和最高价格倍率。选择「全部」也包含以后新增的自定义来源。核验由本站人工核对，标志可展开查看。

### 为什么 Share 不能直接添加市场邮箱？

市场身份由「Token 市场 → 挂售」统一维护。先确认有匹配的商品、API 和模型策略，再由卖家选择范围、额度和时段。普通授权编辑器只读。见[挂售排查](/token-market/selling)和[站点接收规则](/token-market/admission)。

### 只发一句话也要收 $0.10 吗？

$0.10 是下单门槛和暂占金额，实际按订单结算。网络断开后先查原订单，停止和断线按各自规则处理。见[计费与争议](/token-market/billing)。

## 买家

### 我的 API Token 能用于所有 Share 吗？

能。一个 Router 用户 API Token（scope `share:invoke`）走遍你有权访问的所有 Share。不需要为每个 Share 单独申请凭据。

### Token 怎么传？

三种都接受，用你 CLI 支持的那种：

```text
Authorization: Bearer <token>
x-api-key: <token>
x-goog-api-key: <token>
```

### 报 `401 missing-router-api-token` 怎么办？

请求里没带上面三个头中的任何一个。检查 CLI 的环境变量名是否写对。

### 报 `401 invalid-router-api-token` 怎么办？

Token 存在但无效：可能已被吊销、或者你用了另一个区域签发的 Token、或者 scope 不含 `share:invoke`。去 `/account/api-keys` 重新签一个。

### 报 403 / 被拒绝访问怎么办？

Token 有效但你没被授权访问这个 Share。可能是：租期已到、被 Owner 回收、钱包余额不足导致服务暂停、或者 Owner 撤销了和你的买家关系。去 Share Market「选购 → 我的」看租约状态，去 `/account/wallet/` 看余额。

### 报 413 怎么办？

请求体超过 Router 的上限档位（普通 API 默认 10 MB，视频 32 MB，图片 48 MB）。413 **不消耗 Share 并发**。如果是自部署，调 `TOKENSWITCH_ROUTER_PROXY_*_BODY_LIMIT_MB`。

### 报 400 而不是 413？

multipart 形式的 `/v1/images/edits` 另受 Client 内容层限制：单张 20 MiB、合计 32 MiB、最多 16 张，超限返回 400。调 Router 的 image 档位对这条路径无效。

### 怎么付款？

先充值到**平台钱包**（`/account/wallet/`，另付维护费，默认 5%），再租用。付费位按日历月从钱包扣款。Token Market、Share Market 和 Client Market 共用这一个钱包，不再给某个供应商单独付款。见 [钱包与计费](/share-market/billing)。

如果「平台余额」页提示充值暂未开放，说明这个 Router 的官方充值被关闭、仅限 Owner 测试或暂时暂停。已有余额仍可继续消费、转账和续费；没有余额的用户要等 Owner 开放充值。新付费商品不会因此回退到旧的供应商预存与授信轨道。

### 充值了怎么还没到账？

浏览器回跳的成功页不算到账。Router 要向支付网关认证查单、核对付款回执后才入账，支付渠道确认需要时间。金额、币种、网络或付款方式和订单不一致的付款不会自动入账，要等人工核对。**不要重复付款。**

### 余额能提现或退款吗？

不能，也没有自助退款。但可以免费转给同一 Router 上的其他用户；首次转给某人或大额转账需要登录密码确认。服务争议判定的退款会回到你的钱包。

### 前 12 小时免费是怎么算的？

付费拼车位初始默认有 12 小时试用，按**健康服务时长**算 —— 只有 Router 观测到服务健康的时间才计入。试用预算与位子的额度单位一致：Token 位初始默认 100 万 Token，美元等值位初始默认 1 美元等值。这些值 Owner 可以按位子调整，以租用确认页冻结的报价为准。付费 Client 的试用时长由上架配置决定，范围 0–720 小时。试用不扣钱；仅试用用完自动结束，选择继续租用时才从钱包扣第一个月。

### 到期了但我一次都没用过，能退吗？

不能。付费月租按服务「可用」结算，不要求你真的发请求；免费位的固定期限到期即失效，不因未使用而顺延。

### 服务中断了，钱怎么算？租期会延长吗？

付费月租里，Router 观测到服务不可用的时段，那部分钱退回你的钱包。期限不顺延：免费位的固定期限照走；付费位按月续。租之前请确认供应商的在线率。

### 余额不够会怎样？

不会透支，也不会欠款。试用转付费或自动续费时余额不够，服务**暂停**；充值后恢复，暂停那段不补收。暂停第 5 天提醒，默认第 7 天清理终止。开着自动续费时，余额不够下一期会在续费前 72 小时和 24 小时提醒你。

### 我租了好几个 Share，钱怎么扣？

都从同一个平台钱包扣，每个租约按各自的日历月扣款。钱包流水里能逐笔看到。

### 服务有问题怎么办？

在租用卡片上点「反馈服务问题」提交复核。相关供应商收入会被冻结，由 Router 管理员处理；判定退款时钱回到你的钱包。提交本身不会自动退款。

## Share Owner

### Router 会帮我重启 Client 吗？

**不会。**这是最重要的一条边界。

`install-client.sh` 安装的 systemd unit 是 `Restart=no` 且**不 enable**；OpenRC 不配置 respawn 也不加默认运行级别；没有可用 service manager 时只跑一个 `nohup`。

首次开通之后 Router 只记录 `online` / `reconnecting` / `offline` / `disabled`，发心跳、告警和界面提示。**Client 进程的生命周期归 Client 所有者。**

想要自动重启，自己改：

```bash
sudo sed -i 's/^Restart=no$/Restart=always/' /etc/systemd/system/tokenswitch-client.service
sudo systemctl daemon-reload
sudo systemctl enable --now tokenswitch-client
```

### 为什么我的 Share 挂不上市场？

最常见的原因是它是**公开免费**的（`freeAccess = true`）。免费与挂售严格互斥，候选列表会直接过滤掉免费 Share。

还有一种情况：你在控制面把 Share 改成免费但**还没生效**（pending edit），这也会挡住创建或重开挂售。

### 我能同时开免费和挂售吗？

不能。业务事务和数据库触发器双向强制互斥。

### 一个 Share 最多能挂几个位？

20 个拼车位。每个位独立配置价格、用量额度、周期、并发和期限。

### 用量额度留空是什么意思？

不限量。Token 数量和美元等值额度都没有设置。此时重置周期会被归一化成「累计不重置」，UI 不再显示周期选择器 —— 因为无限量的周期没有意义。

### 重置周期和服务期限是一回事吗？

**不是。**

- **重置周期**决定 Token 或美元等值用量什么时候归零（每天 / 每周 / 每月 …）
- **服务期限**决定这个位什么时候到期失效（免费位 1–365 天；付费位按月续，没有固定期限）

一个「每天重置、租 30 天」的免费位是完全合理的配置。

### 定期位到期后会怎样？

走安全吊销流程收回授权。

⚠️ **吊销失败时这个位不会提前回到可售状态** —— 系统宁可少卖也不会把还没真正收回的位再卖一次。

付费位按月续，没有固定期限：买家关掉自动续费就在本月结束后到期，余额不足会先暂停、默认第 7 天终止。

### 我改了价格，已经租出去的位会变吗？

不会。价格在成交时冻结进合同，续费也按原价。改价只影响之后的新租用。

旧 Provider 直收资金轨道下发布的付费位不能继续购买，要重新编辑价格（重新发布）才能被租。

### 我的钱什么时候能拿到？

买家付的钱先记在 Router 的平台账本里。服务可用的时段逐段确认为你的收入，扣平台服务费（默认 10%）；每笔净收入沉淀 **7 天**后自动计入你的平台余额。发布付费位不再要求提现地址。见 [收入与余额](/provider/billing)。

### 市场发来的授权我能改吗？

不能。`manager=routerShareMarket` 的 grant 是 Router 独占写入的，前端只读，Server 与 Router 后端都会拒绝 Owner 伪造、修改或删除。

想终止某个买家的服务，走市场侧的吊销流程，不要直接改 `userGrants`。

### 我能停止向某个买家提供服务吗？

能。在「Provider 设置」的可信买家里撤销和他的买家关系：保存后他不能新租用，现有付费服务被终止，本月没履约的部分退回他的钱包。只想收回某一个租约，用「强制回收」或「回收并拒绝」。

旧版里的「授信」和「永久关闭赊账关系」随旧的供应商直收轨道退役了，见 [已下线功能](/reference/retired)。

### 我自己租自己的付费 Client 会被计费吗？

不会。视为免费。

### 用量统计里为什么没有金额？

Client 侧的用量只统计 **Token / 状态 / 延迟**，不计算成本或 USD。钱只在 Router 侧：买家看平台钱包，供应商看「收入与余额」。

### 改了 provider 为什么 Claude Code 没生效？

Server **不提供 Claude Code 热切换**，需要重启 CLI 使变更生效。这是明确的产品边界。

### 为什么我的账号在报错时不会自动切到另一个账号？

设计如此：**显式绑定，不做故障转移**。Managed OAuth Provider Bundle 必须显式绑定账号；请求不按占用、quota、cooldown、并发或错误切换账号。首个 401 只在**原账号**强刷一次并重放。

## 自部署

### 编译 Router 前要做什么？

必须先构建前端 —— `build.rs` 会用 `include_bytes!` 把 `frontend/out/` 嵌进二进制：

```bash
cd frontend && npm ci && npm run build
cd .. && cargo build --release
```

### 我在环境变量里设了配置，为什么不生效？

`$HOME/.tokenswitch-router/.env` **会覆盖进程已有的环境变量**，而且首次启动时若不存在会自动生成一份默认配置。检查那个文件里有没有同名项。

### 域名要怎么解析？

需要 `*.你的域名` 泛解析（Share 和 Client tunnel 都是子域）。SSH 端口（默认 2222）不能走 Cloudflare 代理，需要一条 DNS-only 记录（如 `origin.example.com`），并把 `TOKENSWITCH_ROUTER_SSH_PUBLIC_ADDR` 指向它。见 [域名与 TLS](/self-host/dns-tls)。

### Router 的 systemd 也是 `Restart=no` 吗？

不是。**Router 应该配 `Restart=always`** —— 这条和 Client 相反。Client 的生命周期归它的所有者，Router 是你自己的基础设施。

### `503 DATABASE_UNAVAILABLE` 是什么？

turso 模式下数据库不可达。Embedded Replica **没有离线写能力**，此时写操作返回 503，`/v1/healthz` 也返回 503。

### 时间不同步会怎样？

签名 ingress 用非对称新鲜度窗口（最多 30 秒前、5 秒未来）。Router 主机时钟漂移会直接变成 401。Router 内建时钟监控（`CLOCK_MONITOR_ENABLED`）会持续观测并告警，但**不会修改系统时间** —— NTP 还是你自己的事。

## 兼容与历史

### 旧独立 Token Market 和站内市场有什么关系？

现在的[站内 Token Market](/token-market/quickstart) 由 Router 直接提供，使用本站钱包和专用 Key。

要分两种：

- 独立 Token Market 服务、市场签发的 `sk-...` key、Gate.io 自动提现 —— 旧系统，已完全下线
- 现在的充值、充值维护费、平台服务费和封闭余额 —— 属于 2026-10 起 Router 内建的**平台钱包**；外部提现随后也已退役。见 [钱包与计费](/share-market/billing) 和 [收入与余额](/provider/billing)

文档里如果还说「平台不经手资金、买家线下付款、供应商确认到账、赊账」，那是 2026-10 之前的供应商直收模型。两者的前后对照见 [已下线功能](/reference/retired)。

### `forSale` / `acl` / `sharedWithEmails` 还能用吗？

不能。这些 v1 字段**出现即拒绝**，camelCase 和 snake_case 两套写法都 fail-closed。

### Tauri 桌面版还维护吗？

它现在只作为 **Provider 预设的审计基线**保留，不作为代码或界面同步源。客户端角色由 `tokenswitch-client` 承担。

## 延伸阅读

- [术语表](/reference/glossary)
- [安全与边界](/reference/security)
- [已下线功能](/reference/retired)
