# 角色与入门路径

TokenSwitch 里常见有五种身份。同一个人可以同时拥有多种身份。

| 角色 | 你是谁 | 入口 |
| --- | --- | --- |
| 买家 | 按量使用模型或租拼车位 | [Token 市场](/token-market/quickstart) · [租 Share 快速开始](/share-market/quickstart) |
| Share Owner | 有 Claude / Codex / Gemini 订阅，想分享或出租 | [Share Owner 快速开始](/provider/quickstart) |
| Client 卖家 | 已有在线 Client，想出租它的能力和出口 | [出租 Client](/client-market/host-provider) |
| Client 租户 | 没有合适机器或需要特定出口，想租在线 Client | [租用 Client](/client-market/rent-host) |
| Router Owner | 自己部署一个 Router / Region | [自部署概览](/self-host/overview) |

## 买家

买家不需要安装 `tokenswitch-client`。偶尔使用模型可选[付费体验或专用 Key](/token-market/quickstart)。选择拼车时，你在 Router 上注册账号、充值平台余额或使用免费位，然后把 Share URL 和 Router 用户 API Token 配进自己的 CLI。

## Share Owner

Share Owner 运行 `tokenswitch-client`，添加 Provider 和账号，创建 Share，再决定私有分享、免费公开、[按时段挂售](/token-market/selling)或挂到 Share Market。

出租中的 Client 不能承接 Token 市场订单。如果只需要在线工作区，可以先去 Client Market 租一个在线 Client。你租到的是隔离工作区，不是 SSH 主机。

## Client 卖家

Client 卖家把自己已经在线、已验证并支持独占管理的 Client 挂到 Client Market。租期内卖家不能使用这台 Client 的业务能力；租户得到应用层工作区。卖家不提供 root、SSH 或主机控制台。

## Client 租户

Client 租户按月使用卖家的在线 Client 和出口 IP。租户可以配置 Provider、Account 和 Share，也可以经营自己的 Share Market 车位，但不能取得主机 shell、Web Terminal 或 installation 私钥。

## Router Owner

Router Owner 部署 `tokenswitch-router`，配置域名、支付渠道、钱包政策和市场参数，并管理[接收规则与核验](/token-market/admission)。Router Owner 能看到必要的运营和审计信息，但看不到 Client 本地加密保存的上游凭据明文。
