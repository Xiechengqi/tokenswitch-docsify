# 租用主机

租一台已经装好 `tokenswitch-client` 的机器。

## 什么情况下需要

你有 token 想分享出去（当 Share Owner），但没有一台能长期开着的机器。

租一台，Router 帮你把 Client 装好，你拿到手就能直接配 Provider 和 Share。

## 流程

1. 进 **Client Market**（`/client-market`），浏览可用主机
2. 看规格、区域、价格（USD / 月，或免费）、期限
3. 发起报价（quote）—— 主机进入 `reserved` 状态锁定报价
4. 确认并提交（`quotes/:id/commit`）。付费主机从**平台钱包**付：确认时先冻结本次需付（还有试用时不冻结），余额不够就「充值后继续」，充值回来重新确认报价
5. Router 开通：SSH 登录目标机器 → 安装依赖 → 部署 `tokenswitch-client` → 注册 → 启动
6. 开通成功后才扣款；免费主机的**服务期限从这一刻开始计算**。开通失败，确认清理完成后释放冻结

付费主机默认白名单准入，可能需要 Host Provider 先批准你。

## 拿到之后

在 `/account/client` 看你的 Client。接着就是标准的 Share Owner 流程：

1. [登录 Client 的 Web 界面](/provider/install)
2. [添加 Provider 和账号](/provider/add-provider)
3. [创建 Share](/provider/share)
4. [挂到 Share Market](/provider/listing)

## 进程要你自己管

**Router 不会替你重启 Client。**

开通脚本只启动一次，安装的服务不开机自启、不失败重启。机器重启或进程崩溃后，你需要自己拉起来。Router 只会把状态标成 `offline` 并告警。

如果你要长期跑，登进机器把它配成开机自启是值得的。

## 计费

- USD 每月价格，从你的**平台钱包**扣，和你租的 Share 共用同一个钱包
- **前 12 小时健康服务时长试用**，按实际可用服务时长算，不扣钱
- 试用结束扣第一个月；勾选自动续费的话，之后每月从钱包续
- Router 观测到不可用的时段，那部分钱退回你的钱包
- 余额不足时 Router 暂停这台 Client 的隧道，充值后恢复；默认第 7 天仍未恢复就清理终止

免费主机不经过钱包。

租自己的付费主机按免费处理。

充值、暂停、转账和争议的完整规则见 [钱包与计费](/share-market/billing) —— Share 和主机走的是同一套。

## 期限

- **免费主机**：1–365 天固定期限，或永久。固定期限从**开通成功**开始，不是从下单开始
- **付费主机**：按日历月续，没有固定期限；关掉自动续费就在本月结束后到期

到期走安全清理流程回收。

## 我不能做什么

- **不能开 Web 终端。** Router 的 Web 终端只对 Host Provider 本人开放
- 机器的物理和系统层面归 Host Provider

你拿到的是一台跑着 `tokenswitch-client` 的机器的使用权，通过 Client 自己的 Web 界面管理它。

## 延伸阅读

- [Client Market 概览](/client-market/overview)
- [Share Owner 快速上手](/provider/quickstart)
- [钱包与计费](/share-market/billing)
