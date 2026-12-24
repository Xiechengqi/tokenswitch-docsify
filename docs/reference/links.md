# 相关链接

## 项目仓库

| 项目 | 角色 | 仓库 |
| --- | --- | --- |
| **tokenswitch-client** | Client（本体） | [Xiechengqi/tokenswitch-client](https://github.com/Xiechengqi/tokenswitch-client) |
| **tokenswitch-router** | Router、Token / Share / Client Market | [Xiechengqi/tokenswitch-router](https://github.com/Xiechengqi/tokenswitch-router) |
| **本文档站** | 系统文档 | [Xiechengqi/tokenswitch-docsify](https://github.com/Xiechengqi/tokenswitch-docsify) |

> 系统只有**两个运行时组件**：`tokenswitch-client` 与 `tokenswitch-router`。Tauri 桌面应用与独立的 Token Market 服务已不再是运行时角色，见 [已下线功能](/reference/retired)。

## 下载

Client（`tokenswitch-client`）：

```bash
# amd64
wget https://github.com/Xiechengqi/tokenswitch-client/releases/download/latest/tokenswitch-client-linux-amd64
# arm64
wget https://github.com/Xiechengqi/tokenswitch-client/releases/download/latest/tokenswitch-client-linux-arm64
```

[安装 Client](/provider/install) 时请使用信任的 Router 地址与自己的账号邮箱。

```bash
curl -fsSL 'https://example.com/install-client.sh' | bash -s -- 'https://example.com' 'owner@example.com'
```

Router：

```bash
wget https://github.com/Xiechengqi/tokenswitch-router/releases/download/latest/tokenswitch-router-linux-amd64 \
  -O /usr/local/bin/tokenswitch-router && chmod +x /usr/local/bin/tokenswitch-router
```

## 公开站点

官网网络页汇总新加坡和美国两个种子最近验证可用的公开站点。每个站点使用自己的域名、账号和账务。[查看站点与域名](https://tokenswitch.org/zh/network/)

## 仓库内的权威文档

[站内 Token Market 运维与协议](https://github.com/Xiechengqi/tokenswitch-router/blob/master/docs/architecture/token-market.md) · [买家接入](/token-market/api) · [卖家挂售](/token-market/selling) · [站点准入](/token-market/admission)

系统文档（本站）讲「怎么用」，仓库文档讲「怎么实现」。有冲突时以仓库文档为准。

Router：

- `docs/README.md` — 全部文档的索引（带状态标记）
- `docs/architecture/overview.md` — 架构真值来源
- `README.md` — 完整环境变量表、API 端点分组、部署
- `docs/architecture/protocol.md` — 协议线格式。第 14 节说明节点发现及各 Router 的 `GET /v1/federation/directory` 目录接口
- `docs/wallet/market-platform-wallet.md` — 平台钱包当前契约
- `docs/history/market-platform-wallet-implementation.md` — 平台钱包实施过程归档

Client：

- `docs/README.md` — 全部文档的唯一索引（带权威性标记）
- `docs/architecture/overview.md` — 架构叙述真值来源
- `docs/guide/getting-started.md` — 安装、初始化、远程 OAuth、本地验证
- `docs/guide/configuration.md` — 全部配置项
- `docs/share/access-policy.md` — Share Contract v2 与退役字段清单
- `docs/provider/coverage.md` — Provider 类型与 preset 覆盖
- `AGENTS.md` — 开发约定

## 第三方依赖

部署时可能需要：

| 服务 | 用途 | 必需？ |
| --- | --- | --- |
| [Resend](https://resend.com/) | 邮箱验证码、Client 生命周期邮件 | **是** —— 不配就没人能登录 |
| [Cloudflare](https://www.cloudflare.com/) | Router 域名 CDN + TLS | 推荐（注意 SSH 端口需 DNS-only） |
| [Turso](https://turso.tech/) | libSQL 远程数据库 | 否（默认 local 模式） |
| [Telegram Bot API](https://core.telegram.org/bots/api) | 用户通知 / 运维告警 | 否 |

## 协议规范

反代兼容的上游协议：

- [Anthropic Messages API](https://docs.anthropic.com/en/api/messages) — `/v1/messages`
- [OpenAI API reference](https://platform.openai.com/docs/api-reference) — `/v1/chat/completions`、`/v1/responses`、`/v1/models`
- [Gemini API](https://ai.google.dev/api) — `/v1beta/*`

## 反馈

| 问题类型 | 去哪 |
| --- | --- |
| 文档错漏 | [tokenswitch-docsify issues](https://github.com/Xiechengqi/tokenswitch-docsify/issues) |
| Client bug（安装、供应商、Share、用量） | [tokenswitch-client issues](https://github.com/Xiechengqi/tokenswitch-client/issues) |
| Router bug（市场、账务、隧道、公开面） | [tokenswitch-router issues](https://github.com/Xiechengqi/tokenswitch-router/issues) |
| 服务纠纷 | 在租用卡片上「反馈服务问题」，由 Router 管理员复核，见 [钱包与计费](/share-market/billing) |

> 提 issue 时不要粘贴 Token、API Key、SSH 凭据或未脱敏的日志原文。

## 延伸阅读

- [更新历史](/reference/changelog)
- [已下线功能](/reference/retired)
