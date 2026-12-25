# Share Owner 快速上手

你手上有 Claude / Codex / Gemini 的订阅或 API key，想把用不完的额度分给别人（或者收点钱）。

端到端大概 30 分钟。

## 前提

- 一台能长期开着的 Linux 服务器（VPS、NAS、家用机都行），或一个已接入 Router 的在线 Client
- 至少一份可用的上游凭据
- 一个邮箱

准备在 Token 市场按量出售时，请使用自己的 Client。出租中的 Client 不承接该市场的订单。仅需工作区或准备提供拼车位时，可去 [Client Market 租一个在线 Client](/client-market/rent-host)。你得到的是隔离工作区，不是 SSH 主机；拿到后直接从第 2 步继续。

## 1. 装 Client

```bash
curl -fsSL 'https://sgptokenswitch.cc/install-client.sh' | bash -s -- 'https://sgptokenswitch.cc' 'you@example.com'
```

将示例站点和邮箱换成你信任的 Router 与自己的账号邮箱。脚本下载 Client、初始化并启动进程。可选参数见[安装 Client](/provider/install)。

## 2. 打开管理界面

打开安装摘要或邮件中的 Client URL，按提示在绑定的 Router 验证邮箱，已有账号也可用登录密码。安装时不能指定密码。也可从 Router 的 Client 卡片打开控制台，无需公开 `15721`。

## 3. 添加 Provider 和账号

**Provider** 是接入配置（接口地址、协议、模型映射），**账号** 是具体凭据（API key 或一次 OAuth 登录）。

在 Web 界面里选 app（Claude / Codex / Gemini）→ 选 Provider 预设 → 添加账号。

OAuth 类的登录全程在 Server 侧完成，不需要桌面应用。

详见 [添加 Provider](/provider/add-provider)。

> **你的凭据不会离开这台机器。** 本地用 XChaCha20-Poly1305 加密存储，Router 永远拿不到明文。

## 4. 创建 Share

Share 是对外的入口。绑定一个或多个账号，Router 给它分配子域名。

**默认是私有的**（`freeAccess = false`）。

详见 [创建 Share](/provider/share)。

## 5. 选择如何出售

如果只在晚上闲置或本周期即将结束，可[按时段挂售到 Token Market](/token-market/selling)。先确认上游许可，再到挂售页选择 API、模型和额度。价格由站点设定，后续看「Token 市场 → 我的用量 → 挂售收益」。走这条路径可跳过下面的拼车配置。

### 出租拼车位

回到 Router 的 **Share Market**（`/share-market`），点「添加 Share」，从你当前 active、尚未挂售的 Share 里选一个。

然后创建拼车位（最多 20 个），每个独立配置：

- Token 或美元等值用量额度与重置周期
- 并发限额
- 每月 USD 价格（留空 = 免费位）
- 付费位的试用：试用时间（初始默认 12 小时）与试用预算（Token 位初始默认 100 万 Token，美元等值位初始默认 1 美元等值）
- 免费位的服务期限（1–365 天，或无固定期限）；付费位按月续

发布付费位只要求有效供应商身份，不再需要外部提现地址。

详见 [挂到市场](/provider/listing)。

## 6. 配拼车准入策略

付费位默认**白名单**（界面上叫「仅可信买家」）—— 别人租之前要你批准。

免费位默认**黑名单**（「默认开放」）—— 没被拉黑就能直接租。

准入只决定谁能租；付费服务由买家从平台钱包付，不用你授信。在 **账户 → Provider 设置**（`/account/provider-settings/`）管理。详见 [准入策略](/provider/access)。

## 7. 等人来租，然后收入自动到账

- 试用期（默认 12 小时健康服务时长）不扣买家的钱，也不产生你的收入
- 试用结束，从买家的平台钱包扣第一个月，之后按月续
- 服务可用的时段逐段确认为你的收入，扣平台服务费（默认 10%）；不可用的时段退回买家
- 每笔净收入沉淀 **7 天**后自动计入你的平台余额
- 余额可以继续消费、按邮箱转账，或发行成卡密出售；不能外部提现

详见 [收入与余额](/provider/billing)。

## 关键取舍

| 你想要 | 怎么配 |
| --- | --- |
| 只给几个朋友用，不收钱 | 私有 Share + `userGrants` 逐个授权，不挂市场 |
| 公开免费给所有登录用户 | 开 `freeAccess`（**不能同时挂市场**） |
| 按量出售闲置时段 | 私有 Share + 绑定站点的市场授权，核对接单时段和限额 |
| 按月出租 | 挂 Share Market，配拼车位价格 |

`freeAccess` 和拼车挂牌**严格互斥**，系统在业务事务和数据库层双向阻止。

## 延伸阅读

- [安装 Client](/provider/install)
- [创建 Share](/provider/share)
- [挂到市场](/provider/listing)
- [看板与用量](/provider/dashboard)
