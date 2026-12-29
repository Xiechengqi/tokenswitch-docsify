# 安装 Client

Client 是 `tokenswitch-client` —— 一个 Rust 单二进制，内嵌 Web 管理界面，没有桌面依赖。

> 早期版本用的是 Tauri 桌面应用。它**已经退役**，现在只作为 Provider 预设的审计基线保留。见 [已下线功能](/reference/retired)。

## 环境要求

- Linux（x86_64 或 aarch64）
- 能连出公网（Client 主动连出到 Router，不需要公网入站）
- root 或可 sudo

## 一行安装

```bash
curl -fsSL 'https://sgptokenswitch.cc/install-client.sh' | bash -s -- 'https://sgptokenswitch.cc' 'you@example.com'
```

从[官网](https://tokenswitch.org/zh/download/)选择你信任的 Router。将示例里的两个站点地址同时换成该 Router，邮箱换成你自己的账号邮箱。脚本下载对应架构的程序到 `/usr/local/bin/tokenswitch-client`，初始化并启动进程。

请确认这个邮箱由你控制。该账号可以管理 Client，启用 Web 终端后还能以服务账号执行命令。

可在邮箱后加 `--client-subdomain my-client` 指定可用的子域名，省略时自动生成。`--disable-web-terminal` 可关闭内置终端。**安装命令不接受密码。** 打开安装摘要或邮件里的 Client URL，在绑定站点完成[邮箱验证或账号登录](/router/login)。

## 服务不会自动重启

安装的服务是**刻意**这么配的：

- systemd unit：`Restart=no`，且不 `enable`（不开机自启）
- OpenRC：不配 respawn，不加入默认 runlevel
- 没有受支持的服务管理器时：只跑一次 `nohup`

**Router 不会替你拉起进程。** 隧道断了 Router 只会记录 `offline` 并告警。

想要开机自启和崩溃重启，自己改：

```bash
sudo systemctl enable tokenswitch-client
sudo sed -i 's/^Restart=no$/Restart=always/' /etc/systemd/system/tokenswitch-client.service
sudo systemctl daemon-reload
sudo systemctl restart tokenswitch-client
```

## 手工安装

不想用脚本：

```bash
# amd64
curl -fsSL -o /usr/local/bin/tokenswitch-client \
  https://github.com/Xiechengqi/tokenswitch-client/releases/download/latest/tokenswitch-client-linux-amd64
# arm64 换成 tokenswitch-client-linux-arm64
chmod +x /usr/local/bin/tokenswitch-client

tokenswitch-client init \
  --owner-email you@example.com \
  --router-url https://sgptokenswitch.cc

tokenswitch-client --host 127.0.0.1 --port 15721
```

首次初始化不会签发登录凭据。请从受信任的本机或私有管理通道完成初始化，再访问 Client URL。

## 数据存哪

默认 `~/.tokenswitch-client/`（可用 `--config-dir` 或 `TOKENSWITCH_CLIENT_CONFIG_DIR` 改）。

| 文件 | 内容 |
| --- | --- |
| `server.json` | Owner 邮箱、Router 配置、client tunnel 子域名、请求体上限 |
| `providers.json` | Provider 配置 |
| `accounts.json` | 账号凭据（加密） |
| `accounts.key` | 根密钥 |
| `shares.json` | Share 定义 |
| `tunnels.json` | 隧道状态 |
| `usage/` | 用量记录 |
| `backups/` | 自动备份 |

目录 `0700`、文件 `0600`，启动时加独占锁防止两个进程共用一个目录。

**这些文件里有 token 和 secret，绝对不要提交到 git、不要放进公开备份。**

## 打开管理界面

优先使用安装摘要里的 Client URL，或从 Router 的 Client 卡片进入控制台。若显示域名尚未绑定，等待安装邮件或从 Router 控制台确认。请将 `15721` 限制在受信任的管理网络内。

登录后可[创建 Share](/provider/share)，再选择[按量挂售](/token-market/selling)或[出租拼车位](/provider/listing)。

## 验证

```bash
curl -s http://127.0.0.1:15721/health
curl -s http://127.0.0.1:15721/version
```

诊断命令（只读本地配置，不启动 HTTP）：

```bash
tokenswitch-client config validate
tokenswitch-client doctor
tokenswitch-client doctor --check-port
```

`config print` 输出脱敏摘要，**不会**打印密码哈希、Router 私钥 / control secret 或任何 provider / account token。

## 升级

Client 支持自升级；也可以手工换二进制：

```bash
sudo systemctl stop tokenswitch-client
sudo curl -fsSL -o /usr/local/bin/tokenswitch-client <release-url>
sudo chmod +x /usr/local/bin/tokenswitch-client
sudo systemctl start tokenswitch-client
```

数据目录不受影响。

## 延伸阅读

- [添加 Provider](/provider/add-provider) — 装完的下一步
- [自部署概览](/self-host/overview) — 想连自己的 Router
- [安全与边界](/reference/security)
