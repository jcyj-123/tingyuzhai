# 听雨斋 · 云舟文集

一个古风个人博客。以宣纸、水墨、朱印为底色，收散文、随笔、游记、书信与诗笺。

- 首页：竖排卷首、近日文章、诗笺、作者小传
- 文集：按年份归档，支持体裁筛选与全文搜索
- 文章页：独立阅读页、阅读进度、上一篇 / 下一篇、复制链接、打印
- 关于：书信体自述、平生小记、所好、联系方式
- 夜读模式、移动端适配、滚动显现、落花与云雾动效、无障碍减弱动效支持

## 本地预览

在本目录运行任意静态文件服务器即可：

```powershell
python -m http.server 8080
```

然后访问 <http://localhost:8080>。

## 修改内容

站内文章、诗笺、时间线等内容集中在 `assets/js/data.js`：

- `site`：邮箱、GitHub 地址等联系信息
- `essays`：文章。每篇包含 `id`、标题、体裁、日期、阅读时长、摘要、标签与正文 HTML
- `poems`：诗笺，每行一句
- `timeline`、`favorites`：关于页的时间线与所好

> 页眉、卷首和页脚中的“听雨斋”“云舟”等品牌文字直接写在各个 HTML 里；若要全站改名，请同时全局搜索替换。文章正文支持 `<p>`、`<h3>`、`<blockquote>` 等简单 HTML。

> 目前文章、诗笺、生平均为示例文字，请替换成你自己的内容。GitHub Pages 有约 10 分钟缓存，更新后若未立即生效，请按 `Ctrl + F5` 强制刷新。

## 目录

```
index.html            首页
essays.html           文集
post.html?id=...      文章阅读页
about.html            关于
404.html              自定义 404
assets/css/style.css  样式
assets/js/data.js     内容配置
assets/js/app.js      页面交互
assets/js/theme-init.js  夜读模式防闪烁
assets/img/           图标与分享封面
tools/make_og.py      重新生成分享封面（可选）
```

## 部署

本站是纯静态站点，已按 GitHub Pages 的仓库子路径设计（全部使用相对路径），可直接发布：

1. 推送到 GitHub 仓库的 `main` 分支；
2. 仓库 **Settings → Pages** 中选择 **Deploy from a branch**，分支 `main`，目录 `/ (root)`；
3. 稍候访问 `https://<用户名>.github.io/<仓库名>/`。

当前站点已发布于：<https://jcyj-123.github.io/tingyuzhai/>

`.nojekyll` 已包含，避免 Jekyll 处理静态资源。

## 许可

文字内容版权归作者所有，转载请注明出处。页面样式可自由修改使用。
