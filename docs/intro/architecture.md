# 架构

TokenSwitch 有**三个逻辑角色**，但只有**两个运行时组件**：Client（`tokenswitch-client`）和 Router（`tokenswitch-router`）。Router 进程同时承担 路由、Token Market、Share Market、Client Market 和平台钱包。

## 组件

### tokenswitch-client（Client）

Rust 单二进制，内嵌 Web 管理界面，跑在 Share Owner 或 Client 租户的机器上。

它负责：

- 管理 Claude / Codex / Gemini 三类 app 的 Provider 配置与 Account 凭据
- Server-native OAuth、刷新、profile 与配额查询
- 创建 Share，把账号绑定到 Share 上
- 向 Router 注册 installation、申请子域名、建立 SSH 反向隧道
- 反代转发 Claude Messages、Codex Chat Completions / Responses、Gemini `/v1beta/*`、OpenAI 兼容 `/v1/models`
- 记录用量、状态与延迟，执行授权额度检查。按量定价与钱包结算由 Router 负责
- 支持 Client Market 的独占管理、租户工作区、租约升级与清理

默认监听 `15721`。这个端口承载管理 UI、控制面和健康检查，**不对外提供推理 API**。

### tokenswitch-router（Router + Markets + Wallet）

Rust 单二进制，部署在公网。单进程承担：

1. **HTTP 服务**：API、Host 子域名反向代理、内嵌前端
2. **SSH 服务**：Client 主动拨出的反向端口转发
3. **数据存储**：业务库使用本地 libSQL 或 Turso Embedded Replica，metrics 独立
4. **内建市场**涵盖按量模型、拼车位和在线 Client 租用
5. **平台钱包**：同站共用的 USD 复式账本

Router **不存任何上游 API key 明文**。

## 直连 Share 的数据链路

```text
Claude Code / Codex CLI / Gemini CLI
   │  标准协议请求 → Router 的 Share URL
   ▼
tokenswitch-router
   │  按 Host 子域名定位 Share
   │  校验准入，注入签名的 ingress context
   │  经 SSH 反向隧道下发
   ▼
tokenswitch-client
   │  验证 ingress 签名与新鲜度
   │  按 Share binding 选中绑定账号
   │  本地解密取出凭据
   ▼
上游模型服务
```

Client 侧验签使用非对称新鲜度窗口：最多接受 30 秒前签发、最多接受未来 5 秒签发的上下文。验签失败返回空正文 `401`，诊断信息只通过内部响应头回传 Router。

## 管理面链路

浏览器直接访问 Client 自己的 Web 界面。Router 的 Clients 页也可以在授权后经 client tunnel 打开 Client 控制台；在 Client Market 租约中，这个入口只属于当前租户。

## Token Market

在专用主机 `token.<Router 规范域名>` 调用 Responses，或在模型广场发起网页付费体验。Router 校验范围、价格和预算，选择有市场授权的 Share，签发执行许可。Client 通过现有隧道接单，在请求发往上游前复核绑定、模型、权限和并发。买家的市场 Key 留在 Router 侧。

卖家可限制接单时段，Owner 可开放标准组合或逐张核验自定义来源。见[供给准入](/token-market/admission)和[计费规则](/token-market/billing)。

## Share Market

Share Owner 把 active Share 挂到 Share Market，最多创建 **20 个拼车位**。每个拼车位独立配置 Token 或美元等值用量额度、并发限额、每月 USD 价格、试用和服务期限。

租用成功后，Router 通过 pending share edit 在 Client 上创建由 `routerShareMarket` 管理的授权条目。普通 Share 编辑不能修改或删除这类条目。

## Client Market

Client Market 出租**在线 Client 的服务能力和网络出口**，不是 SSH 主机或 root。

卖家选择自己已在线、owner 邮箱已验证并签名声明 `exclusiveManagement` 的 Client 上架。买家成交后，Client 创建独立租户工作区。卖家在租期内不能使用该 Client 的账号、Share 或流量；租户获得控制台与应用管理权，但不能获得 installation 私钥、Web Terminal 或主机 shell。

支持 `physicalHostLease` 的 Client 可以把自己的实体子域直接交给租户。退租后 Client 清理租户工作区并交回签名回执，Router 核对后才释放设备。

## 平台钱包

和钱有关的逻辑**只在 Router**。Client 记录用量并执行授权额度，美元等值限额只用于判断剩余使用资格。

同一 Router 内每个用户有一个 USD 钱包。按量订单暂占余额并按核实用量结算。拼车和 Client 租用按以下流程结算。

```text
买家充值（另付维护费，默认 5%）
 → 报价 → 确认 → 授权或工作区开通成功后扣款
 → 付费服务先试用，再按日历月扣款
 → 服务可用时段扣除平台服务费后计为供应商净收益
 → 净收益沉淀 7 天后自动计入供应商平台余额
```

平台余额是封闭余额：可以继续消费、按邮箱转给同 Router 用户，或发行成卡密出售；**不能外部提现，也不能现金退款**。Router 不提供提现地址、USDT 出款或人工付款登记。

## 安全边界

- 上游凭据只在 Client 本地加密保存
- Router 保存 Share descriptor、准入、租约和账务，不保存上游 key 明文
- Client 验证 Router 注入的 ingress 签名
- Router 与 Client 的控制面使用 installation 身份、Ed25519 签名和 HMAC `control_secret`
- Client Market 不授予 Router 或租户主机 root
- 钱包高风险操作有设备签名、密码确认或明确的安全策略约束

## 延伸阅读

- [关键概念](/intro/concepts)
- [角色与入门路径](/intro/roles)
- [安全与边界](/reference/security)
