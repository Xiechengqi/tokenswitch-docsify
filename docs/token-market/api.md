# Token Market 的 API Key 与 Responses

从同一个 Router 的「Token 市场 → API Key」复制地址和专用 Key。按量调用使用 本站专用域名，例如 `https://token.example.org/v1`。普通 Share 和 Model Hub 用的 Router 用户 API Token 不具有市场扣款权限。

## 创建一把受限的 Key

建议先只选一个模型和来源，再设最高价格倍率、花费额度与到期时间。每个账号最多 20 把。已登录时可在列表点「查看」、隐藏或复制完整 Key。请用密钥管理器保存，避免写入仓库、截图和日志。

| 选择 | 以后会包含哪些供给 |
| --- | --- |
| 全部 | 当前和未来新增的模型、标准来源和官验来源 |
| 仅选当前标准来源 | 此刻选中的标准来源及这些来源今后新增的模型。新增来源需要再勾选 |
| 自选 | 勾选整个供应商会包含它以后的模型。只勾具体模型可把范围固定到来源与模型组合 |

同名模型可能显示在同一个标签下。悬停查看具体供应商。Router 优先使用允许范围内可用的最低倍率来源，低价供给不可用时可能使用更高报价。只想按官方价的一折以内购买，可把最高价格倍率设为 `0.1`。上限约束单价，单笔总价还取决于用量。

日、月额度按 UTC 重置，累计额度不重置。列表可看已用金额、时间进度和重置时间。Key 额度用于派单前检查，最后一笔或多笔在途请求仍可能超出额度。详见[计费与争议](/token-market/billing)。

对于早期只保存摘要的站内 Key，如果「查看」暂时没有完整值，用原 Key 成功查询一次模型目录即可补存加密副本。已丢失原值时请换新，再更新接入应用。

## 先列出模型

下面的 Bash 示例在同一个终端依次运行。把 `token.example.org` 换成 API Key 页显示的主机，地址末尾只保留一个 `/v1`。先将 `TOKEN_MARKET_KEY` 从密钥管理器注入环境，关闭命令跟踪。查询目录不发起推理。模型 ID 在返回值的 `data[].id` 中。

```bash
MARKET_BASE='https://token.example.org/v1'
curl -fsS "$MARKET_BASE/models" \
  -H "Authorization: Bearer $TOKEN_MARKET_KEY"
```

返回的模型受 Key 范围和限价约束。Router 主站的 `GET /v1/token-market/models` 供匿名浏览报价，不能代替上面的 Key 检查。看到模型后仍需有空闲供给才能下单。

## 发送付费请求

填入上一步返回的完整模型 ID。以下示例使用 `jq` 生成 JSON，用 `uuidgen` 创建本次购买的唯一标识。确认钱包与报价后再执行。

```bash
read -r -p 'Model ID: ' model
request_id="$(uuidgen)" &&
body="$(jq -nc --arg model "$model" '{model:$model,input:"Reply with OK",stream:true}')" &&
curl -iN "$MARKET_BASE/responses" \
  -H "Authorization: Bearer $TOKEN_MARKET_KEY" \
  -H "Idempotency-Key: $request_id" \
  -H 'Content-Type: application/json' \
  --data-binary "$body"
```

当前提供标准服务档的 HTTP Responses 文本请求，可流式或非流式。请求体上限 2 MiB。多轮对话请带完整历史。调用方可自行执行函数等本地工具。联网搜索、图片生成等托管工具会被移除，见响应头 `X-TokenSwitch-Removed-Tools`。不支持图片、文件、`previous_response_id`、后台任务、存储或 Chat Completions。

## 超时、查单和停止

**同一笔请求保留原标识。** 使用同一把 Key、相同正文、会话与幂等键重试时，已建单的请求返回 202 和原状态，答案不会重放。内容变化可能返回 409。确认要另买一次时才换标识。

- 已收到 `X-TokenSwitch-Order-Id` 时，在专用域名用同一把 Key 调用 `GET /v1/orders/{id}` 查单，或 `POST /v1/orders/{id}/cancel` 主动停止。
- 首包前先用下面的命令查状态。把 `lookup` 换成 `cancel` 可主动停止。停止先到会阻止同一标识随后建单。已进入终帧核验或已完成的请求无法改为停止单。停止可能收费。

```bash
curl -sS -X POST "$MARKET_BASE/intents/lookup" \
  -H "Authorization: Bearer $TOKEN_MARKET_KEY" \
  -H "Idempotency-Key: $request_id"
```

| 状态码 | 先检查 |
| --- | --- |
| 400 / 401 | 模型 ID、请求格式、专用域名和 Key 是否属于同站 |
| 403 | 暂停、到期、模型或来源未勾选、可用报价超过倍率上限 |
| 402 | 钱包可用余额或 Key 剩余额度不足 |
| 429 | 请求速率、并发或其他在途订单的预留，先等待 |
| 503 | 暂无合格供给。查看广场状态和 `Retry-After`，先确认原请求是否建单 |

怀疑泄露时立即暂停并换新或撤销。换新保留已有用量和配置，撤销不可恢复。修改登录密码后原 Key 需要换新。已执行的请求仍按原订单结算。登录网页可在「我的用量」跨 Key 查询。
