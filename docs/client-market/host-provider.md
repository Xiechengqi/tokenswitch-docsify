# 提供主机（Host Provider）

把一台闲置 Linux 服务器挂到 Client Market 上。

## 你要准备什么

- 一台 Linux 服务器，能被公网 SSH 访问
- root 或可 sudo 的账号
- 稳定的网络和电源

## Router 会对这台机器做什么

Router 用一把**专用外发 Ed25519 provision key** 通过 SSH 登录，然后：

1. 安装依赖
2. 部署 `tokenswitch-client`
3. 完成向 Router 的注册
4. 启动一次进程

安装的服务**不开机自启、不失败重启**。Router **不会**在后续因为隧道离线而重新登录去拉起进程 —— 只会记录状态并告警。

这把 provision key 和 Router 接收 SSH 隧道用的 host key 是**两把独立的钥匙**，不复用。

## 挂上去

在 **Client Market**（`/client-market`）添加主机，填 SSH 连接信息，然后配置：

| 配置项 | 说明 |
| --- | --- |
| 计费方式 | 免费，或 USD 每月价格 |
| 服务期限 | 免费主机：1–365 天固定期限，或永久；付费主机按月续 |
| 准入策略 | 免费主机走 `client_host/free`（默认黑名单）；付费主机走 `client_host/paid`（默认白名单） |

付费主机默认白名单，意味着**你要逐个批准租用方**，或者把这个作用域切成黑名单（「默认开放」）模式。不管哪种，付费都由租用方从平台钱包付，不再需要你授信。

在 **账户 → Provider 设置**（`/account/provider-settings/`）管理准入和准入申请。

## 提现地址

挂付费主机之前，先在 **账户 → 收入与提现**（`/account/earnings/`）保存一个 **USDT（TRON）** 提现地址：用邮箱验证码确认，过完 24 小时冷静期后才能用。地址可用之前发布不了付费主机。

「Provider 设置」里的联系信息只是方便租户联系你，不是收款账户。

## 状态与运维

| 状态 | 你要做什么 |
| --- | --- |
| `idle` | 空闲，等租 |
| `locked` / `reserved` | 交易或报价锁定中，别动 |
| `allocated` | 已租出，正在服务 |
| `draining` | 归还清理中；卡住超 10 分钟 Router 会自动派清理任务 |
| `unreachable` | Router 连不上；超 5 分钟会 SSH 探测，确认无安装痕迹则清记录复位 |
| `abnormal` | 需要你介入排查 |
| `disabled` | 你自己停用的 |

**进程离线要你自己处理。** Router 不会替你重启。想要开机自启或崩溃重启，自己在机器上配置。

## Web 终端

`/client-market` 上你自己的主机条目可以开 Web 终端：xterm.js 经 WebSocket 连到 Router 起的 `ssh` 子进程。

- 一次性 ticket 授权
- 每用户最多 2 个并发会话
- 有空闲超时和硬超时

**只有你本人能开。** 租用方不能，Router 管理员也不能。

## 收钱

和拼车位一样，按 [收入与提现](/provider/billing) 的规则走：

- 前 12 小时健康服务时长是试用，不扣租用方的钱，也不产生你的收入
- 之后从租用方的平台钱包按月扣款
- 服务可用的时段逐段确认为你的收入，扣平台服务费（默认 10%）；Router 观测到不可用的时段退回租用方
- 每笔收入沉淀 7 天后，申请 USDT（TRON）提现，Router Owner 审核后线下转账

租用方余额不足时，Router 暂停这台 Client 的隧道；默认第 7 天仍未恢复就清理终止。

## 延伸阅读

- [Client Market 概览](/client-market/overview)
- [准入策略](/provider/access)
- [收入与提现](/provider/billing)
