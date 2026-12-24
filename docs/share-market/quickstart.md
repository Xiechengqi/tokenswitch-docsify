# 租 Share 快速上手

> 只想按实际用量付费，可先看[Token Market 快速开始](/token-market/quickstart)。

目标：十分钟内让你的 Claude Code / Codex CLI / Gemini CLI 跑起来。

你不需要安装任何东西，只需要一个浏览器和已有的 CLI。

## 1. 选区域并登录

从官网网络页选择一个离你近的可用站点，打开对应 Router。[查看当前公开站点](https://tokenswitch.org/zh/network/)

各区域**独立**：账号、Share、钱包余额都不互通。选定后就一直用它。

登录默认用邮箱验证码。填邮箱 → 收验证码 → 输入 → 进站；也可以在登录后设置密码。

## 2. 取你的 API Token

进 **账户 → API Keys**（`/account/api-keys`）。

这个 Token 是你调用**所有** Share 的唯一凭据。不是每租一个 Share 发一个 key —— 一个 Token 走遍全站。

> Token 明文保存在 Router，可以随时在这一页重复查看，也可以重置。重置后旧 Token 立即失效。

## 3. 挑一个拼车位

进 **Share Market**（`/share-market`）。列表里每个挂牌显示 Owner、绑定的 app（Claude / Codex / Gemini）、在线状态和各拼车位的报价。

看这几项：

- **价格**：USD / 月；标「免费」的是免费位
- **试用**：付费位一般先有一段试用
- **期限**：付费位按月续；免费位是 1–365 天固定期限，或无固定期限
- **用量额度 / 并发限额**：Token 数量或美元等值额度，够不够你用
- **在线状态**：Owner 的机器现在通不通

## 4. 租下来

点「租用」，会弹出**交易确认**：价格（或「免费」）、服务、在线状态、期限；付费位还会展示试用时长与试用预算、你的平台钱包可用余额和本次需付；美元等值位子会展示折算规则。报价有倒计时，过期要点「刷新报价」。

付费位从**平台钱包**付。若你在这个 Share 上还有试用，结账默认是**仅试用**：不检查、不预留余额，试用用完自动退租，不扣钱。你也可以改成「试用后继续租用」；这种选择要求钱包里有完整首期余额，试用结束才扣第一个月。

- **余额够或选择仅试用** → 「确认租用」
- **选择试用后继续但余额不够** → 页面会显示还需充值多少。去 **账户 → 平台余额**（`/account/wallet/`）充值（另付维护费，默认 5%），回来重新报价，再确认

提交会带上你看到的那份报价的版本号，所以**不会出现确认完价格被换掉的情况**。

有两种可能：

- **直接成功** —— 免费位默认黑名单模式，没被拉黑就能直接租
- **需要 Owner 批准** —— 付费位默认白名单模式，需要 Owner 明确允许你。这时会生成一条准入申请，等 Owner 处理

租用成功后，Router 会在 Owner 的机器上创建一条由市场托管的授权。免费位的**固定期限从这一刻开始计时**。

> 付费位统一用平台钱包付款。如果「平台余额」页提示充值暂未开放，说明这个 Router 暂时没有开放新的充值；已有余额仍可付款，没有余额则要等充值开放。

## 5. 拿到 Share URL

进入「Share 市场 → 选购 → 我的」（`/share-market/?view=catalog&scope=mine`），在租用卡片点「连接」查看 Share URL 和 Key。地址示例如下。

```text
https://<子域名>.jptokenswitch.cc
```

## 6. 配置你的 CLI

三个 CLI 都是「改 base URL + 填 Token」两件事。

**Claude Code：**

```bash
export ANTHROPIC_BASE_URL="https://<子域名>.jptokenswitch.cc"
export ANTHROPIC_AUTH_TOKEN="<你的 Router API Token>"
claude
```

**Codex CLI：**

```bash
export OPENAI_BASE_URL="https://<子域名>.jptokenswitch.cc/v1"
export OPENAI_API_KEY="<你的 Router API Token>"
codex
```

**Gemini CLI：**

```bash
export GOOGLE_GEMINI_BASE_URL="https://<子域名>.jptokenswitch.cc"
export GEMINI_API_KEY="<你的 Router API Token>"
gemini
```

Token 也可以放在 `Authorization: Bearer`、`x-api-key` 或 `x-goog-api-key` 任一请求头里，Router 都认。

详细说明和验证方式见 [用 CLI 调用](/share-market/using-cli)。

## 7. 先用掉试用

付费位一般先有试用：初始默认 **12 小时健康服务时长**；Token 位的试用预算初始默认 100 万 Token，美元等值位初始默认 1 美元等值（以报价冻结的设置为准）。**试用不扣钱。**用这段时间确认：

- 模型和你要的一致
- 延迟可以接受
- 用量额度够用

不合适就选择仅试用或在试用结束前归还，一分钱不花。选择继续租用后，试用用完才从钱包扣第一个月。

## 接下来

- [挑位子和租用](/share-market/rent) — 准入、报价、期限的细节
- [用 CLI 调用](/share-market/using-cli) — 三个 CLI 的完整配置和排障
- [钱包与计费](/share-market/billing) — 充值、月租、暂停和争议怎么走
