# 出租 Client

把一台已经在线运行 `tokenswitch-client` 的设备挂到 Client Market。

## 你要准备什么

- 一台已经安装并运行 `tokenswitch-client` 的 Linux 设备
- 这个 Client 已向 Router 注册，并且 tunnel 在线
- owner 邮箱已验证
- Client 版本支持独占管理和当前租赁协议
- 你接受租期内不能使用这台 Client 的业务能力

不需要向 Router 提供 SSH 密码、root 密钥或服务器控制台权限。

## Router 会做什么

Router 只通过 Client 主动建立的 HMAC 控制通道发送固定租约指令，例如检查、上架、开始租约、延长、隔离、清理和交还。它不会 SSH 登录你的机器，不会安装依赖，也不会在租约外取得 shell。

这把控制通道钥匙用于 installation 身份和租约指令，不是主机 root 凭据。

## 挂上去

在 **Client Market**（`/client-market`）的「我的挂售 → 添加」选择设备，也可以从 Clients 卡片带入。Router 预检通过后配置：

| 配置项 | 说明 |
| --- | --- |
| 月租 | USD / 月；自租成交价为零 |
| 试用 | 0–720 小时健康服务时长 |
| 免费天数 | 免费上架可不限期，也可设 1–365 天；付费上架不能同时配置免费天数 |
| 准入策略 | 免费和付费分别走 `client_host/free`、`client_host/paid` 作用域 |

付费上架需要先具备有效供应商身份。你可以在预检页面按引导认领自己的 Market Provider 身份。正式上架时 Router 会重新核验设备、在线状态和收费条件。

## 租期内你不能做什么

租期内你不能使用这台 Client 的账号、Share、流量或工作区，也不能用本机回环地址绕过这个边界。你的 installation 身份、owner 邮箱和主机级设置仍属于你，但应用管理权归当前租户。

所有身份的物理控制台和 Web Terminal 在租期内关闭。 Router 也不会替你保留一条进入机器的 SSH 通道。

## 升级和重启

租户可以在 Router Clients 页对自己的租约发起升级、重启、回滚和自动升级设置。相关任务按租约隔离。你作为卖家不能在租期内代替租户控制工作区。

租约结束并清理完成后，设备交还给你。owner 的原密码仍保留在 Client 上，但你需要重新登录。

## 收钱

收入规则和 Share 拼车位相同：

- 买家从平台钱包付款
- 试用期不产生收入
- 服务可用的时段扣平台服务费后计入你的净收益
- Router 观测到不可用的时段退回买家
- 净收益沉淀 7 天后自动计入你的平台余额
- 没有外部提现地址、链上提现或人工付款登记

详见 [收入与余额](/provider/billing)。

## 下架与占用

你可以下架尚未成交的设备。已有租约继续履约和结算，不能因为下架而直接终止。退租清理完成前，设备仍按占用处理，不能重新出租。

## 延伸阅读

- [Client Market 概览](/client-market/overview)
- [准入策略](/provider/access)
- [收入与余额](/provider/billing)
