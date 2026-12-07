# Dashboard

Router 自带一个公开 Web 面板，访问区域站点根路径即可（如 `https://jptokenswitch.cc/`）。**默认匿名可读**，不用登录。

前端是 Next.js 静态导出，`build.rs` 把 `frontend/out/` 编译进二进制，由 catch-all 路由提供服务 —— 单文件部署，没有外部资源依赖。i18n 覆盖 `en` 和 `zh-CN`。

## 公开可看的

| 内容 | 来源 |
| --- | --- |
| 世界地图（活跃 Client 的大致位置，按坐标聚合成点） | `GET /v1/public/map-points` |
| 网络统计 | `GET /v1/public/network-stats` |
| 公告 | `GET /announcement` |
| 嵌入用徽章 | `GET /v1/public/embed/global.svg`、`/v1/public/embed/usage/:user_id` |
| Share Market 挂牌目录 | `GET /v1/share-market/listings` |
| Client 公开聊天室历史 | `GET /v1/chat/*` |
| Client 进程日志（最近 5 分钟公开投影，最多 10 行） | `GET /v1/server-logs/*` |

地图点是按 IP 推断的城市级坐标聚合，一个点可能对应多个 Client，所以点数和 Client 总数对不上是正常的。

## 登录后

登录默认用邮箱验证码，也可以设置登录密码，见 [登录与密码](/router/login)。

| 页面 | 内容 |
| --- | --- |
| `/share-market` | Share Market：选购拼车位 /「我的租用」/「我的挂售」 |
| `/client-market` | Client Market：在线 Client 目录、「我的挂售」、「Client 租用」 |
| `/clients` | 你的 Client 列表，可开控制台和终端 |
| `/account` | 账户首页 |
| `/account/api-keys` | 你的 API Token（调用所有 Share 用的那个） |
| `/account/notifications` | 邮件与 Telegram 通知，含钱包与交易通知 |
| `/account/provider-usage` | 作为供应商的用量 |
| `/account/consumer-usage` | 作为买家的用量 |
| `/account/wallet/` | 平台余额：充值、转账、充值记录、钱包流水、服务争议 |
| `/account/provider-settings/?tab=income` | 收入与余额（有供应商身份或收入记录时使用） |
| `/account/rentals/` | Share 市场和 Client 市场租用的统一视图，可按市场过滤 |
| `/account/provider-settings/` | Provider 设置：联系信息、准入策略、准入申请 |

旧地址中，`/account/share/`、`/account/client/` 会跳到 `/account/rentals/`；`/account/market-access`、`/account/market-readiness` 会跳到 `/account/provider-settings/`。旧 `/account/billing` 和 `/account/payments` 已删除，不再提供。

## Client 控制台与终端

`/clients` 页每个条目有「控制台」和「终端」两个按钮，都在 iframe 弹窗里打开。

请求经 **client tunnel** 转发到你的 `tokenswitch-client`，鉴权由 Client 自己的 Web 登录态负责 —— 所以你**不需要把 15721 端口暴露到公网**。

「终端」是把 Client 的 Web URL 加上 `?view=terminal&embed=1` 打开。`embed=1` 让 Client 前端隐藏自己的页头和状态条，只渲染终端画布，窗口标题栏由 Router 这侧提供。

> Client Market 租约开始后，所有身份的物理控制台和 Web Terminal 都会关闭。这里描述的是你自己的、未出租 Client 的管理入口。

## 通知

`/account/notifications` 配邮件和 Telegram，两个开关独立，**至少启用一个**。

Telegram 未绑定或 Bot 未就绪时开不了，服务端执行相同约束。绑定完成发生在 Telegram 侧，页面会以 3 秒间隔轮询，5 分钟后自动停止。

## 公开数据的边界

Router 公开面会展示部分供给、健康和交易对手信息：Share Market 的挂牌 owner 邮箱、Client 的 owner / 卖家邮箱，以及安全的公开错误信息。Client Market 的租户邮箱不公开，只有该租约的卖家、租户本人和 Router 管理员可见。公开服务事件使用字段白名单，不发布买家身份、钱包余额、付款 reference 或私有争议。

旧的供应商直收轨道（赊账 / 账单）历史事件可能仍包含当时公开发布过的账单金额、收款方式与联系方式、付款 reference、凭证 URL 和争议原因。它们只是历史证据。

**平台钱包的数据不公开**：余额、充值、钱包流水、转账和收入只有你本人能看（Router 运营方处理充值核对和争议时能看到相关记录），接口禁止缓存。

**唯一的保密例外**（绝不出现在数据库、API、日志或 UI 里）：API Key、OAuth / Session token、Cookie、Authorization、密码、secret、私钥、SSH / lease 凭据。

后端在写入前就拒绝敏感字段和带凭据的 URL，命中凭据片段的错误文本整体替换为占位符；Web UI 还会独立做一遍字段、文本和 URL 过滤。

旧收款资料里的币种是例外中的例外：`kind=crypto` 且值为 `USDT` / `USDC` 时作为公开资产符号放行。

## 管理员入口

Router 管理员另有两个入口：

- `/settings` —— 受管环境变量，按 7 个配置域组织
- `/operations` —— 版本与服务操作、Router 日志、通知投递历史、管理员审计

普通用户看不到。

`/settings` 的市场分类里还有「平台钱包」：财务模式、充值渠道、维护费与转账限额、Provider 平台服务费、待核对充值、服务争议。财务配置只有 Router Owner（`TOKENSWITCH_ROUTER_OWNER_EMAIL`）能改。

## 延伸阅读

- [邮箱登录](/router/login)
- [Share 访问与脱敏](/router/share-access)
- [Router 环境变量](/reference/router-env)
