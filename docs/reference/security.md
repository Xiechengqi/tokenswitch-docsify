# 安全与边界

这一页写明**凭据在哪里终止**、**什么是公开的**、**什么绝不公开**，以及各方各自负责什么。

## 凭据的三层终止

系统里有三类凭据，它们分别在不同的地方终止，互不透传。

```text
买家的 Router API Token
  └── 终止于 Router
        Router 校验 scope share:invoke，解析出用户主体
        Client 永远看不到这个 Token

Share 内部密钥
  └── 绑定在隧道路由上
        Client 只看到这个，用来确认「这是我的哪个 Share」

供应商凭据（Claude / Codex / Gemini API Key、OAuth token）
  └── 终止于 Client
        永不上行到 Router，永不出现在任何公开面
```

换句话说：**Router 不持有供应商凭据，Client 不持有买家凭据。**

## 边缘鉴权

买家用自己的 Router 用户 API Token 调用 Share URL。三种头都接受：

```text
Authorization: Bearer <token>
x-api-key: <token>
x-goog-api-key: <token>
```

失败返回：

| 情况 | 响应 |
| --- | --- |
| 一个头都没带 | `401 missing-router-api-token` |
| Token 无效 / 无 `share:invoke` scope | `401 invalid-router-api-token` |

## Token 市场的隐私和扣款权限

网页体验和[按量 API](/token-market/api)的正文都交给第三方卖家的设备处理，卖家可能留存。官验只说明本站核对过来源，无法保证请求保密或上游没有转发。请勿提交密钥、隐私信息和未经允许外发的代码。

市场专用 Key 可从钱包扣款。按应用分配 Key，限制来源、模型、倍率、额度和期限。登录后可以在市场页再次查看完整 Key，离开共用设备前请退出。新版市场 Key 的可查看副本加密保存在 Router。泄露时立即暂停、换新或撤销，并核对[订单](/token-market/billing)。下节只涉及普通 Router 用户 API Token。

## ⚠️ Router 用户 API Token 以明文存储

Router 把用户 API Token 存在明文列（`user_api_tokens.token_plaintext`）里，以支持在界面上重复显示。

**含义**：数据库泄露 == 活跃 Token 泄露。

对自部署运维方：数据库文件、备份和 Turso 凭据要按「等同于全量用户凭据」的级别保护。

## Ingress 上下文签名

Router 转发给 Client 时附带签名上下文。

- **非对称新鲜度窗口**：最多接受 30 秒之前签发、5 秒之内的未来
- 校验失败返回**空 body 的 401**，不泄露任何诊断信息；诊断只走回 Router 的内部响应头
- Router 必须剥掉调用方自带的 `x-user-email` / `x-user-country*`
- Client 的推理上下文**只接受**签名上下文重新注入的 `x-tokenswitch-user-*`
- `is_internal_share_context_header()` 会剥掉来自公网来源的 `x-tokenswitch-ingress-*`

因为窗口很窄，**Router 主机的时钟漂移会直接变成 401**。Router 内建时钟监控只观测和告警，不修改系统时间。

## 请求体上限协商

三档上限（普通 10 MB / 媒体 32 MB / 图片 48 MB，均可配置）。Router 在每个转发请求上写一个**未签名**的 `x-tokenswitch-ingress-body-limit`（十进制字节），Client 取 `min(本地上限, 声明值)`。

**为什么未签名是安全的**：伪造这个头只能**降低**上限，不能提高。最坏结果是自己的请求被更早拒绝。

上限是**内存缓冲上限，不是限速**。请求体读取发生在 `try_acquire_share_permit` **之前**，所以超限返回 `413` 时**不消耗 Share 并发**。

## 公开数据边界

Router 的公开面**刻意**公开一部分供给、健康和交易对手信息。这不是疏忽，是产品设计；但公开范围按角色和接口裁剪，不能理解为“所有邮箱都公开”。

当前边界：

- Client 的 owner / 卖家邮箱可以在 Client 或 Client Market 供给信息中公开
- Client Market 的**租户邮箱不公开**：只有该租约的卖家、租户本人和 Router 管理员能看到；其他人只看到「已租出」
- Share Owner / 供应商可能向交易对手展示邮箱或自行填写的业务联系方式
- 公开 Provider 排名使用稳定公开名称和 opaque ID，不直接暴露 canonical email、Router user ID、余额或合同金额
- Share 的最近错误快照中，Owner / 管理员能看到完整 caller email，匿名和非 Owner 用户看到脱敏邮箱
- 公开服务事件只使用白名单字段；不发布买家身份、钱包余额、付款 reference、私有争议或原始诊断

旧的供应商直收轨道（赊账 / 账单）历史事件可能仍包含当时公开发布过的发票金额、收款方式、付款凭证号、凭证图片 URL 或争议原因。这些记录只作历史证据，不代表平台钱包继续公开同类资金信息。

**平台钱包的数据不公开**：余额、充值、钱包流水、转账和收入只有你本人能看（Router 运营方处理充值核对和争议时能看到相关记录）。资金接口按登录用户或管理员权限过滤，并设置 `Cache-Control: private, no-store`。

**参与市场即意味着你的身份或联系方式可能按上述规则展示给交易对手。**如果这对你不可接受，不要挂售或租用。

## 唯一的保密例外

以下内容**绝不**出现在数据库、API、日志或界面中 —— 没有例外，没有「脱敏后可见」：

- API Key
- OAuth / Session token
- Cookie
- `Authorization` 头
- 密码
- secret
- 私钥
- SSH / lease 凭据

唯一的窄例外：旧收款资料里的 `PaymentMethod.token` 在 `kind=crypto` 且值为 `USDT` / `USDC` 时允许出现 —— 因为那是币种标识，不是凭据。

支付渠道的 API / Webhook 密钥另走一套：用独立的支付主密钥加密后存库，Settings 读接口不回显明文。

**争议材料和公开事件数据里也不允许出现凭据。**提交争议时不要粘贴日志原文。

## Client 日志的可见性

| 查看者 | 上限 |
| --- | --- |
| 已验证的 Client Owner | 100 行 |
| 匿名访客 | 10 行 |
| 非 Owner 的登录用户 | 10 行 |
| 非 Owner 的管理员 | 10 行 |

匿名公开投影另外限制为**最近 5 分钟**（`SERVER_LOG_PUBLIC_ENABLED` 可关）。

Client 审计日志落在 Router 自有的 JSONL / gzip 文件里，不进业务数据库。

## 速率限制与滥用保护

登录：

| 维度 | 默认 |
| --- | --- |
| 验证码有效期 | 300 秒 |
| 发码冷却 | 60 秒（必须 < TTL） |
| 单挑战最大输错 | 5 次 |
| 单邮箱每小时 | 30 次 |
| 单 IP 每小时 | 20 次 |
| 单来源每小时 | 10 次 |

通用：10 分钟内 10 次失败 → 封禁 1 小时。

并发限流有 **6 个独立的 key**：`share_id`、`share_id:app`、`share_id:app:email`、用户 IP（免费档）、图片任务、市场邮箱。

Client 注册另有三层速率桶（来源 / 全局 / 公钥）、三层新身份持久化额度，以及一道未绑定 Owner installation 的总水位闸。

## 真实客户端 IP

`src/cf.rs` **硬编码** Cloudflare 的 IPv4 / IPv6 段，**不调用任何 Cloudflare API**。

- 对端在 CF 段内 → 信任 `CF-Connecting-IP` / `CF-IPCountry` / `CF-ASN`
- 否则 → 用 socket 对端 IP

这意味着换用其他 CDN 时需要改代码，不是改配置。

## 请求生命周期与兜底

六个独立阶段边界（请求体 / 响应头 / 首个业务事件 / 业务空闲 / 下游背压 / 绝对生存期）。后台 pump 会持续读取上游响应，所以**即使调用方停止消费，并发也会释放**。

10 秒周期的 watchdog 按唯一 lease 幂等回收漏网请求并告警，**从不重启 Router**。

管理员兜底：`POST /v1/admin/proxy/share-requests/force-release`，`requestId` 与 `shareId` 二选一（恰好一个）。

## 谁负责什么

| 角色 | 负责 |
| --- | --- |
| **买家** | 保管自己的 API Token；充值时按订单核对网络、币种和精确金额，不重复付款；转账前核对收款邮箱；接受公开面会显示自己的邮箱 |
| **Share Owner** | 保管供应商凭据；Client 进程的存活；接受公开面会显示自己的邮箱 |
| **Client 卖家** | 主机与 Client 进程本身的安全；理解租期内应用管理权归租户，但不提供 root、SSH 或 Web Terminal |
| **Router 运维方** | 数据库与备份（内含明文 Token 和平台钱包账本）；支付主密钥备份；NTP；TLS；告警渠道。作为 Router Owner：配置支付渠道与费率，核对待查充值，处理支付核对与服务争议 |

⚠️ **Router 不负责保持 Client 存活。**见 [FAQ](/reference/faq)。

## 自部署运维方的检查清单

- [ ] `$HOME/.tokenswitch-router/.env` 权限收紧（它会覆盖进程环境变量，且含 Turso token、Resend key、Telegram token）
- [ ] 数据库文件与备份按「全量用户凭据」级别保护
- [ ] NTP 已配置且被监控
- [ ] SSH 公开地址走 DNS-only 记录，不经 CDN 代理
- [ ] Router 的 systemd 配 `Restart=always`
- [ ] 备份策略覆盖 libSQL 业务库（metrics 库可丢）
- [ ] 支付主密钥（数据目录下的 `market-payment-master-key`，或 `TOKENSWITCH_ROUTER_MARKET_PAYMENT_MASTER_KEY(S)`）和数据库**分开**备份；库里已有支付凭据而主密钥缺失时 Router 拒绝启动
- [ ] 用户通知 Bot 与运维告警 Bot 用两个不同的 Telegram Token

## Client 侧的数据文件

Client 数据目录下的这些文件可能包含 token、secret 或账号信息，**绝不能提交到 git**：

```text
accounts.json      accounts.key       providers.json
shares.json        tunnels.json       usage/
image-capabilities/
```

`tokenswitch-client config print` 输出的是脱敏摘要，**不打印** password / API token hash、router private key / control secret、provider / account token。

## 延伸阅读

- [Share 访问与脱敏](/router/share-access)
- [Router 环境变量](/reference/router-env)
- [常见问题](/reference/faq)
