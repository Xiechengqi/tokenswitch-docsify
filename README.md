# TokenSwitch 系统文档

TokenSwitch 的系统级文档站，发布在 **[docs.tokenswitch.org](https://docs.tokenswitch.org)**。

官网 **[tokenswitch.org](https://tokenswitch.org)** ·
Client **[tokenswitch-client](https://github.com/Xiechengqi/tokenswitch-client)** ·
Router **[tokenswitch-router](https://github.com/Xiechengqi/tokenswitch-router)**

TokenSwitch 由 Client 和 Router 组成。买家可按模型用量付费、租 Share 拼车位，或租在线 Client 工作区。卖家在自己的 Client 上管理上游账号，Router 按站点管理准入和 USD 钱包。

## 内容在哪

所有文档都在 `docs/`，`docs/_sidebar.md` 是目录。

| 入口 | 路径 |
| --- | --- |
| 架构与概念 | `docs/intro/` |
| 按量调用、挂售、准入与核验 | `docs/token-market/` |
| 租 Share 拼车位 | `docs/share-market/` |
| 想出 token | `docs/provider/` |
| 出借或租用在线 Client | `docs/client-market/` |
| 想自部署 | `docs/self-host/` |
| Router 控制台 | `docs/router/` |
| 名词、FAQ、环境变量 | `docs/reference/` |

## 上游元数据

本仓库 fork 自 docsify。上游项目的 `CHANGELOG.md`、`CONTRIBUTING.md` 和 `SECURITY.md` 保留在 `upstream/docsify/`，避免与 TokenSwitch 产品文档混在仓库根目录。

## 本地预览

```bash
npx serve docs      # 或任意静态服务器，需支持目录 index
```

站点用 [docsify](https://docsify.js.org) 渲染（本仓库 fork 自 docsify，运行时资产自托管在
`docs/vendor/`，见 `docs/vendor/VERSIONS.txt`）。路由是 history 模式，因此本地预览需要一个
会把未知路径回落到 `index.html` 的服务器；线上由 `tools/build-docs-site.mjs` 为每个页面生成
真实的目录 index，避免 GitHub Pages 用 404 状态码回落。

## 校验与发布

```bash
node tools/check-docs.mjs        # 侧边栏覆盖、死链、下线页引用
node tools/build-docs-site.mjs   # 生成 _site/（含 sitemap.xml、robots.txt）
```

push 到 `main` / `develop` 后由 `.github/workflows/deploy-docs.yml` 自动发布到 `gh-pages`。
