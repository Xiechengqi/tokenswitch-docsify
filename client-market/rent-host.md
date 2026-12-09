# 租用 Client

租用一个已经在线、已接入 Router 的 `tokenswitch-client` 工作区。

## 什么情况下需要

你有 token 想分享出去，但没有一台适合长期运行的机器，或者你需要某个国家、地区、网络出口下的 Client。

租到之后，你得到的是一个独立的应用层工作区，不是 Linux root，也不是 SSH 主机。

## 流程

1. 进 **Client Market**（`/client-market`），浏览可租 Client
2. 查看地区、出口、在线率、硬件、版本、价格和试用
3. 带上架项 `revision` 发起报价
4. 在报价有效期内确认
5. Router 通知 Client 创建隔离工作区
6. 工作区就绪后，从 Router 的 Clients 页或租约入口进入控制台

报价不直接占库存。提交时 Router 重新检查准入、库存、版本和钱包余额。已成交的重复提交会返回原租约，不会创建第二份。

## 你能做什么

在租约有效期内，你可以：

- 登录这台 Client 的控制台
- 添加 Provider 和账号
- 创建并经营 Share
- 使用它的出口 IP 和地区
- 查看该工作区的用量和请求记录
- 在授权范围内重启、升级、回滚和设置自动升级
- 退租前下载工作区备份

接着就是标准的 Share Owner 流程：[添加 Provider 和账号](/provider/add-provider)、[创建 Share](/provider/share)、[挂售拼车位](/provider/listing)。

## 你不能做什么

- 不能获得服务器 root 或 SSH shell
- 不能打开 Web Terminal
- 不能读取 installation 私钥
- 不能访问卖家或其他租户的工作区
- 不能把这台 Client 当作通用 VPS 使用

## 计费

付费租约使用你的平台钱包：

- 按月 USD 计价
- 试用按健康服务时长计算，不扣钱
- 有剩余试用时默认可选择**仅试用**：不检查、不预留余额，试用结束自动退租；改成「试用后继续租用」才要求完整首期余额
- 试用结束扣第一个月，之后可按日历月自动续费
- 服务不可用的时间退回钱包
- 余额不足时暂停服务，恢复后重新起算
- 关闭自动续费后，本月结束不再续

完整规则见 [钱包与计费](/share-market/billing)。

## 退租

退租前可以先下载自己的工作区备份。确认退租后，公网访问立即失效，Client 删除租户工作区并交回清理回执。历史账务和审计记录保留，但工作区数据不会保留给下一任租户。

## 延伸阅读

- [Client Market 概览](/client-market/overview)
- [Share Owner 快速上手](/provider/quickstart)
- [钱包与计费](/share-market/billing)
