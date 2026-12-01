# TokenSwitch 是什么

TokenSwitch 是一组开源工具，让**手上有 AI 编程订阅额度的人**和**想用这些额度的人**直接连接。

它的形态很具体：Share Owner 把自己的订阅账号做成一个 **Share**，在上面开出最多 20 个**拼车位**；买家租一个位置（付费位按月计价），用自己的 Claude Code / Codex CLI / Gemini CLI 直连。没有代充、没有 API key 转卖；付费统一走 Router 内的**平台钱包**。

## 两个组件，三个角色

| 角色 | 由谁承载 | 干什么 |
| --- | --- | --- |
| **Client** | `tokenswitch-client` | 跑在 Owner 自己的机器上，持有上游账号凭据，本地反代，通过隧道接入 Router |
| **Router** | `tokenswitch-router` | 公网入口，子域名反代、SSH 反向隧道、签名校验与身份注入 |
| **Client / Share Market** | `tokenswitch-router`（内建） | 拼车位挂售与租用（Share Market）、服务器供给与租用（Client Market），以及两边共用的平台钱包 |

Router 与两个 Market 是**同一个进程**，不是三个服务。和钱有关的逻辑全部在这个进程里，Client 不碰钱。

**[tokenswitch-client](https://github.com/xiechengqi/tokenswitch-client)** — Client。Rust 单二进制 + 内嵌 Web 管理界面，无桌面依赖，可跑在 VPS、NAS 或自己的电脑上。它管理 Claude / Codex / Gemini 三类 app 的供应商与账号，创建 Share，并为本地 CLI 提供反代。

**[tokenswitch-router](https://github.com/xiechengqi/tokenswitch-router)** — Router。Rust 单二进制，部署在公网。HTTP API + 子域名反代 + 内嵌前端（`:80`），SSH 反向隧道服务端（`:2222`），libSQL 状态存储。它**不存任何上游 API key 明文**。

## 一次请求怎么走

```text
Claude Code / Codex CLI / Gemini CLI
   │  标准协议请求，指向 Router 的 Share URL
   ▼
tokenswitch-router
   │  验签、注入签名身份上下文（ingress context）
   │  SSH 反向隧道
   ▼
tokenswitch-client（跑在 Owner 的机器上）
   │  按 Share binding 选中绑定的账号，本地取出凭据
   ▼
上游模型服务（Claude / Codex / Gemini / ...）
```

两点要记住：

- Router 不知道上游凭据，它只按子域名把请求转给对应的 Client。
- Client 的管理端口（默认 `15721`）**不对外提供推理 API**，外部请求只能从 Router 的 Share URL 进来。

## 钱怎么走

**钱只在 Router 的平台钱包里走。** 每个 Router 用户一个 USD 钱包，Share Market、Client Market 和所有供应商共用：

```text
买家充值到平台钱包（另付维护费，默认 5%）
 → 租用：报价 → 确认 → 授权下发 / 主机开通成功后才扣款
 → 付费位先试用（默认 12 小时健康服务时长），试用不扣钱
 → 之后按日历月扣款，可选自动续费；余额不足就暂停服务
 → 服务可用的时段计入供应商收入（平台服务费默认 10%），不可用的时段退回买家钱包
 → 收入沉淀 7 天 → 供应商申请 USDT（TRON）提现 → Router Owner 审核后线下转账
```

余额不能提现，但可以免费转给同一 Router 上的其他用户。记账只用 USD，人民币只是近似显示。服务争议由 Router 管理员处理，退款回到钱包。

免费拼车位和免费主机不经过钱包。

> 平台钱包由每个 Router 的 Owner 单独启用（完成真实收款验收后批准切换，单向不可回退），启用前付费拼车位仍按旧的「买家 × 供应商」预存与授信结算，Client Market 的新付费主机暂不开放购买；启用后统一走平台钱包，旧的赊账、账单和线下付款只用来了结已有的账。详见 [钱包与计费](/share-market/billing) 和 [收入与提现](/provider/billing)。

## 多区域

当前有四个公开区域，各自独立部署一套 Router：

| Region | 域名 |
| --- | --- |
| japan | https://jptokenswitch.cc |
| singapore | https://sgptokenswitch.cc |
| hongkong | https://hktokenswitch.cc |
| usa | https://ustokenswitch.cc |

## 我应该看哪一节

- **想用别人的额度** → [租 Share 快速开始](/share-market/quickstart)
- **手上有额度想共享出去** → [Share Owner 快速开始](/provider/quickstart)
- **有闲置服务器，或想租一台来跑 Client** → [Client Market 概览](/client-market/overview)
- **想看公开数据，或登录看自己的 Share** → [路由 Dashboard](/router/dashboard)
- **想自己搭一套** → [自部署概览](/self-host/overview)

不熟悉这套系统的话，先看 [架构](/intro/architecture) 和 [关键概念](/intro/concepts)，五分钟。

> 早期版本还有独立的 Token Market 服务和 Tauri 桌面客户端，二者都已下线。如果你看过旧文档，请读 [已下线功能](/reference/retired)。

## 许可证

各项目均为开源，许可证以各自仓库为准。
