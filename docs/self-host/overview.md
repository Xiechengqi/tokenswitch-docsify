# 自部署概览

不用公共区域站点，在自己的域名下跑一整套 TokenSwitch。

## 你需要什么

| 项 | 要求 |
| --- | --- |
| Router 服务器 | 一台有公网 IP 的 Linux 机器，能开 80 和 2222 端口 |
| 域名 | 一个能配 **wildcard DNS** 的域名 —— 整个域会被 Router 接管 |
| Client 机器 | 至少一台，可以和 Router 同机，通常分开 |
| Resend 账号 | 用于发邮箱验证码；不配就没法登录 |

wildcard DNS 是硬要求：每个 Share 和每个 Client 都占一个子域名，必须 `*.example.com` 全部指向 Router。

## 部署顺序

```text
1. 域名与 DNS       ──►  wildcard A 记录指向 Router
2. 部署 Router      ──►  下载二进制、配 .env、起服务
3. 配 TLS           ──►  Cloudflare 代理，或自己上证书
4. 接入 Client      ──►  install-client.sh 指向你的 Router
5. 验证             ──►  建 Share，打通一次真实请求
```

要开通按量市场，另按[接收规则与核验](/token-market/admission)检查专用子域名、版本、销售许可和钱包。站点升级不会自动开放接单。

## Router 是什么

`tokenswitch-router` 是单个 Rust 二进制，一个进程三个职责：

- **HTTP**（默认 `0.0.0.0:80`）—— API + 基于 Host 子域名的反向代理 + 内嵌前端，共用同一端口
- **SSH**（默认 `0.0.0.0:2222`）—— 基于 `russh` 的反向端口转发，一次性密码认证
- **数据** —— 业务库用本地 libSQL 或 Turso Cloud Embedded Replica；metrics 用独立本地库；Server 审计日志写自有 JSONL / gzip 文件，不进业务库

前端在编译期由 `build.rs` 内嵌进二进制，**单文件部署，没有外部资源依赖**。

## 数据库选哪个

| 模式 | 适用 |
| --- | --- |
| `local`（默认） | 单机部署。libSQL 文件在 `$HOME/.tokenswitch-router/tokenswitch-router.db` |
| `turso` | 需要托管数据库或多实例读。用 Embedded Replica：读本地副本，写委派给 Turso primary |

Turso 模式**不启用 offline writes**：Turso 不可达时写操作返回 `503 DATABASE_UNAVAILABLE`，`/v1/healthz` 同时返回 `503`。远端恢复后自动恢复健康。

新手用 `local`。

## 单区域还是多区域

自部署通常只需一个区域。每个区域各自部署一套 Router，独立管理用户、Share 和钱包。

自建公网 Router 首次初始化节点发现时默认「公开加入」。本站验证公网 DNS 后会自动联系种子 `https://sgptokenswitch.cc` 和 `https://ustokenswitch.cc`，其他节点直接验证本站后即可在地区菜单中显示它。Owner 可在「设置 → 站点访问 → Router 节点发现」改为「仅浏览」或「关闭发现」，也可以补充种子或查看探测结果。重启沿用已保存的参与方式。

## 你要自己承担什么

自部署意味着你就是 Router 管理员：

- **邮件送达** —— 配 Resend、配 SPF/DKIM，验证码发不出去谁都登不进来
- **数据库备份** —— 业务库里有全部用户、Share、准入数据和平台钱包账本
- **支付主密钥备份** —— 数据目录下的 `market-payment-master-key`（或 `TOKENSWITCH_ROUTER_MARKET_PAYMENT_MASTER_KEY(S)`）要和数据库**分开**备份。库里已有支付凭据而主密钥缺失时，Router 拒绝启动
- **时钟准确** —— ingress context 有 ±30s/+5s 的新鲜度窗口，时钟飘了全站请求失败。Router 内建时钟监控（只观测和告警，**不会修改系统时间**）
- **平台钱包（要收费的话）** —— 你就是 Router Owner（`TOKENSWITCH_ROUTER_OWNER_EMAIL`）：在 Settings 配置充值渠道（如 DujiaoPay、Binance Pay）、充值维护费和 Provider 平台服务费；先用 `shadow` 模式完成 Owner 侧真实收款验收，满足渠道验证和账务健康条件后把官方充值开放为 `enabled`。这个模式只控制充值入口，不决定新订单的资金轨道，也不阻止已有余额流转。之后处理服务争议和待核对的充值。供应商收益成熟后自动进入平台余额，Router Owner 不再审核外部提现或登记线下转账
- **汇率** —— 不用手工维护：Router 每 15 分钟自动获取 USD/CNY。`TOKENSWITCH_ROUTER_MARKET_USD_CNY_RATE` 只是还没成功获取过时的回退值

## 管理入口

部署完成后，可从以下入口管理本站。

- `/settings` —— 受管环境变量，按 7 个配置域组织（General & Display、Connectivity、Data & Lifecycle、Identity & Security、Notifications、Observability、Marketplace）。Marketplace 里另有「平台钱包」面板，财务配置只有 Router Owner 能改
- `/token-market/?view=manage` 由 Router Owner 管理接收规则、自定义来源、定价、订单审计、[请求链路](/token-market/billing)和风控
- `/operations` —— 版本与服务操作、Router 日志、通知投递历史、管理员审计

`.env` 是配置的唯一权威来源，**启动时会覆盖进程中预先存在的同名变量**。全部字段都能通过 Web 改。Secret 只返回「是否已配置」，API 从不返回明文。

## 延伸阅读

- [部署 Router](/self-host/router-deploy)
- [域名与 TLS](/self-host/dns-tls)
- [接入 Client](/self-host/client-onboard)
- [Router 环境变量](/reference/router-env)
