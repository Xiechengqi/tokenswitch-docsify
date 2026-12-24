# Client Market 概览

[Token Market](/token-market/quickstart) 按模型用量收费，Share Market 出租拼车位。Client Market 交易的是**在线 Client 的服务能力和网络出口**。

## 它解决什么

想当 Share Owner，需要一台长期在线、已经接入 Router 的 `tokenswitch-client`。不是所有人都有合适的机器或网络出口。

Client Market 让已有 Client 的拥有者把这台 Client 按月出租。租户得到的不是服务器 root，也不是 SSH 主机，而是一个隔离的 Client 工作区：

- 可以登录 Client 控制台
- 可以配置 Provider、账号和 Share
- 可以使用这台 Client 的出口 IP、地区和已验证的运行环境
- 可以在授权范围内重启、升级、回滚和设置自动升级

卖家在租期内不能使用这台 Client 的业务能力。独占管理由 Client 签名声明，Router 按租约指令和回执核对。

## 不出售什么

Client Market **不卖主机 root，不卖 SSH 登录，也不由 Router 到目标机器上安装系统依赖**。

Router 不持有用于登录卖家机器的 provision key。它只通过 installation 已建立的 HMAC 控制通道发送固定的租约指令。租户也不能打开 Web Terminal；租约开始后，所有身份的物理控制台和 Web Terminal 都关闭。

## 上架与交付

卖家从自己已经在线、owner 邮箱已验证、支持独占管理的 Client 中选择设备上架。Router 先做预检：

- installation 在线且版本满足要求
- Client 声明 `exclusiveManagement`
- 付费上架前确认供应商身份
- 需要时通过一次性 challenge 探测国家或地区与出口特征

买家报价并确认后，Router 通过签名控制通道让 Client 创建独立的租户工作区。工作区就绪后租约进入 `active`。

支持 `physicalHostLease` 的 Client 会把自己的实体子域直接交给租户。旧版本 Client 和迁移前的存量租约使用 `rent-` 别名；这不是新成交失败后的自动回退。租户 Share 位于该租约自己的工作区内，与卖家数据隔离。

## 生命周期

上架项和租约是两个对象。

- 上架项表示卖家是否仍在出售这台 Client，可能处于上架、下架、占用或不可交付等状态
- 租约表示某个买家在一段时间内独占工作区，常见状态包括 `starting`、`active`、`ending`、`cleaning` 和已释放

设备短暂离线不会自动改写已经成交的租约。Router 结合隧道健康、签名回执、升级状态和清理结果判断能否再次出租。

## 计费与期限

付费 Client 使用与 Share 相同的平台钱包：

- 按月 USD 计价
- 付费租约默认先试用，试用时长由上架配置决定，范围 0–720 小时
- 试用只计服务健康时间，不扣款
- 试用结束后扣第一个月，之后可按日历月自动续费
- Router 观测不到服务可用的时段退回买家钱包
- 余额不足时暂停服务，恢复后重新起算计费月

卖家自租按免费处理，不经过钱包，但仍独占一个工作区并受同一套清理规则约束。

## 退租与清理

退租先生成预览，再由买家确认。确认后公网访问立即失效，Client 清理租户工作区并交回签名回执。Router 核对回执后才释放设备。即使退款或结算已先行完成，只要清理回执未交回，上架项仍视为占用。

租户可在退租前下载自己工作区的备份。备份只包含租户工作区，不包含 installation 私钥、卖家账号或卖家工作区。

## 我是哪一边

- 我有在线 Client，想出租它的能力和出口 → [出租 Client](/client-market/host-provider)
- 我想租一个已接入 Router 的 Client → [租用 Client](/client-market/rent-host)

## 延伸阅读

- [架构](/intro/architecture)
- [Share Owner 快速上手](/provider/quickstart)
- [收入与余额](/provider/billing)
