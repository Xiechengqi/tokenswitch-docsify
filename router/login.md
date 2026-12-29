# 登录与密码

Router 默认使用邮箱验证码登录，也可以设置登录密码后用密码登录。邮件通过 Resend 发送。

## 邮箱验证码登录

1. 站点右上角「登录」
2. 填邮箱
3. 收 6 位验证码
4. 输回去
5. Router 签发 access token + refresh token

验证码登录仍然是验证邮箱所有权的基础流程。未注册或尚未设置密码的邮箱不能直接用密码登录。

## 登录密码

完成验证码登录后，可以在用户菜单里设置登录密码：

- 6–128 个 Unicode 字符，最多 512 个 UTF-8 字节
- 不强制大小写、数字或符号组合
- 修改密码要先验证当前密码或邮箱验证码。10 分钟内刚用邮箱验证码登录的，不用再验证
- 修改密码会撤销此前所有浏览器 Session，需要用新密码重新登录。API Key 不受影响，可以继续使用
- 忘记密码时，在改密窗口里点「忘记了？用邮箱验证码」，或重新用邮箱验证码登录后直接设置新密码

登录密码也用于确认钱包中的高风险操作，例如首次转给某个收款人、500 美元及以上转账、卡密交付或导出、Owner 财务写入。它不是每次转账都要输入的“交易验证码”。

## Token 有效期

| 项 | 默认值 | 环境变量 |
| --- | --- | --- |
| 验证码有效期 | 300 秒 | `TOKENSWITCH_ROUTER_AUTH_CODE_TTL_SECS` |
| 发码冷却 | 60 秒 | `TOKENSWITCH_ROUTER_AUTH_CODE_COOLDOWN_SECS` |
| Access token | 1800 秒（30 分钟） | `TOKENSWITCH_ROUTER_AUTH_SESSION_TTL_SECS` |
| Refresh token | 2592000 秒（30 天） | `TOKENSWITCH_ROUTER_AUTH_REFRESH_TTL_SECS` |

Access token 过期后用 refresh token 自动续，30 天内不用重新收验证码。

冷却必须小于验证码有效期，Settings 保存时会校验这条关系。

## 限流

| 维度 | 默认上限 | 环境变量 |
| --- | --- | --- |
| 单邮箱每小时发码 | 30 | `TOKENSWITCH_ROUTER_AUTH_EMAIL_HOURLY_LIMIT` |
| 单 IP 每小时发码 | 20 | `TOKENSWITCH_ROUTER_AUTH_IP_HOURLY_LIMIT` |
| 单来源每小时发码 | 10 | `TOKENSWITCH_ROUTER_AUTH_SOURCE_HOURLY_LIMIT` |
| 单挑战最多输错 | 5 次 | `TOKENSWITCH_ROUTER_AUTH_MAX_VERIFY_ATTEMPTS` |

密码登录和网页改密另有独立的持久化尝试预算。触发限流返回 `429`，等冷却过去再来。

## 相关端点

| 端点 | 用途 |
| --- | --- |
| `POST /v1/auth/email/request-code` | 请求验证码 |
| `POST /v1/auth/email/verify-code` | 校验并换 session |
| `POST /v1/auth/password/login` | 密码登录 |
| `POST /v1/auth/session/refresh` | 续期 |
| `GET /v1/auth/session/me` | 当前身份 |
| `POST /v1/auth/session/logout` | 登出 |

## API Token 是另一回事

浏览器 Session 用于网页操作。**调用 Share 用的是 API Token**，在 `/account/api-keys` 获取，和 Session 是两套凭据。

一个 API Token 走遍全站所有你有权访问的 Share —— 不是每租一个 Share 发一个 key。

Token 在 Router 侧**以明文列存储**（为了支持在 UI 里重复展示）。这意味着数据库泄露等同于活跃 Token 泄露。所以：**别把 Token 放进公开仓库、日志或截图**，怀疑泄露就在同一页重置。

部分 API 支持带 scope 的 Token，例如市场准入接口的 `market:access:read` / `market:access:write`；Share 调用用的 scope 是 `share:invoke`。

## 各区域独立

各区域站点独立管理账号和钱包。从页脚切换到另一个 Router 后，需要在那个站点登录，看到的余额也属于该站点。

## 邮箱验证与钱包转账

平台钱包的余额转账要求**收发双方**都用邮箱验证码登录过这个 Router。系统自动创建的账号、只靠旧 Session 或 API Token 使用的账号都不算；在这项要求上线前登录过的，需要退出后用验证码重新登录一次。

转账本身不再发送交易邮箱验证码。首次转给某个收款人、500 美元及以上转账等高风险操作会要求输入登录密码，见 [钱包与计费](/share-market/billing)。

## 聊天室的额外限制

Client 公开聊天室的历史匿名可读，但**发送真人消息必须用 Router 登录 Session** —— 普通用户 API Token 不能发。

## 延伸阅读

- [Dashboard](/router/dashboard)
- [Share 访问与脱敏](/router/share-access)
- [Router 环境变量](/reference/router-env)
