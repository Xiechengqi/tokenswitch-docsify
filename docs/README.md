# TokenSwitch 是什么

TokenSwitch 让你按量使用模型、租用固定的 Share 拼车位，或把自己有权出售的闲置额度分享出去。每个 Router 独立运营，提供的市场、模型、价格和支付渠道可能不同。

## 从你想做的事开始

| 需求 | 入口 | 费用和访问方式 |
| --- | --- | --- |
| 只想用几次模型 | [Token Market 按量使用](/token-market/quickstart) | 网页付费体验或专用 API Key，按请求实际用量结算 |
| 想长期用同一个 Share | [Share Market 租拼车位](/share-market/quickstart) | 免费位或付费月租，用 Router 用户 API Token 调用 |
| 有自己的账号，需要在线工作区和网络出口 | [Client Market 租用](/client-market/overview) | 按租约使用独立的 Client 工作区，宿主机由卖家控制 |
| 有订阅额度想分享 | [创建 Share](/provider/quickstart) | 私有授权、公开免费、[按时段挂售](/token-market/selling)或[挂售拼车位](/provider/listing) |
| 运营一个站点 | [自部署 Router](/self-host/overview) | 配置区域、钱包和[接收规则与官验](/token-market/admission) |

## 谁处理请求

- [tokenswitch-client](https://github.com/Xiechengqi/tokenswitch-client) 在提供方的 Linux 机器上管理上游账号，持有凭据并主动连接 Router。默认管理端口 `15721` 不提供公网推理 API。
- [tokenswitch-router](https://github.com/Xiechengqi/tokenswitch-router) 接收请求、校验权限，经反向隧道交给 Client。市场和钱包内建在 Router 中。直连 Share 和统一模型入口使用已有授权，按量市场另行检查 Key、报价和余额。

使用第三方供给时，请求正文会由卖家的设备处理。请先阅读[安全与边界](/reference/security)，避免发送敏感内容。

## 钱包和区域

从[官网网络页](https://tokenswitch.org/zh/network/)选一个信任的站点。**同一站点的市场共用一个 USD 钱包，余额不跨站。** 余额可以消费、转给本站用户或发行卡密，不支持外部提现。充值渠道由各站开放。

月租按合同和可用服务计算，见[钱包与计费](/share-market/billing)。按量请求需要至少 $0.10 可用余额，见[按量计费与争议](/token-market/billing)。卖家净收益通常满 7 天且无限制时计入本站余额。

## 进一步了解

- [架构](/intro/architecture) · [关键概念](/intro/concepts) · [角色与入门路径](/intro/roles)
- [Router 控制台](/router/dashboard) · [常见问题](/reference/faq)
- 旧独立 Token Market 服务和它签发的 `sk-…` 已停用。当前站内市场从 `/token-market/` 进入，详见[版本区别](/reference/retired)。

## 许可证

各项目均为开源，许可证以各自仓库为准。
