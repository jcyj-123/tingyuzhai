/* ============================================================
   听雨斋 · 页面交互
   ============================================================ */
(function () {
  "use strict";

  const BLOG = window.BLOG || { site: {}, essays: [], poems: [], timeline: [], favorites: [] };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- 日期 ---------- */
  const CN_DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

  function cnNumber(n) {
    if (n <= 10) return n === 10 ? "十" : CN_DIGITS[n];
    if (n < 20) return "十" + CN_DIGITS[n - 10];
    if (n === 20) return "二十";
    if (n < 30) return "廿" + CN_DIGITS[n - 20];
    if (n === 30) return "三十";
    return "三十" + CN_DIGITS[n - 30];
  }

  function dateCN(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const year = String(y).split("").map((x) => CN_DIGITS[Number(x)]).join("");
    const day = d <= 10 ? "初" + CN_DIGITS[d] : cnNumber(d);
    return year + "年" + cnNumber(m) + "月" + day + "日";
  }

  function dateDot(iso) {
    return iso.replaceAll("-", ".");
  }

  /* ---------- 主题 ---------- */
  function initTheme() {
    const btn = $("#themeToggle");
    if (!btn) return;
    const icon = $(".theme-icon", btn);
    const label = $(".theme-label", btn);

    function apply(theme) {
      const dark = theme === "dark";
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      if (icon) icon.textContent = dark ? "日" : "夜";
      if (label) label.textContent = dark ? "日读" : "夜读";
      btn.setAttribute("aria-label", dark ? "切换日读模式" : "切换夜读模式");
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", dark ? "#151713" : "#f3eddf");
    }

    let stored = null;
    try { stored = localStorage.getItem("tingyu-theme"); } catch (e) { /* ignore */ }
    apply(stored === "dark" ? "dark" : "light");

    btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem("tingyu-theme", next); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- 导航 ---------- */
  function initNav() {
    const header = $("#siteHeader");
    const menuBtn = $("#menuBtn");
    const menu = $("#mobileMenu");

    function onScroll() {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 30);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!menuBtn || !menu) return;

    function setMenu(open) {
      menuBtn.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    }

    menuBtn.addEventListener("click", () => {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });

    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* ---------- 滚动显现 ---------- */
  let revealObserver = null;

  function observeReveals() {
    const items = $$(".reveal:not(.is-visible):not(.hero .reveal)");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
    }
    items.forEach((el, i) => {
      if (!el.style.transitionDelay && i < 4) el.style.transitionDelay = (i * 70) + "ms";
      revealObserver.observe(el);
    });
  }

  /* ---------- 落花 ---------- */
  function initPetals() {
    const host = $("#petals");
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 760) return;

    const count = 9;
    for (let i = 0; i < count; i++) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = (5 + Math.random() * 90) + "vw";
      petal.style.animationDuration = (14 + Math.random() * 14) + "s";
      petal.style.animationDelay = (-Math.random() * 22) + "s";
      petal.style.transform = "scale(" + (0.55 + Math.random() * 0.8) + ")";
      petal.style.opacity = String(0.25 + Math.random() * 0.4);
      host.appendChild(petal);
    }
  }

  /* ---------- 首页：文章 ---------- */
  function renderFeatured() {
    const host = $("#featuredPosts");
    if (!host) return;
    const posts = BLOG.essays.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

    host.innerHTML = posts.map((post, i) => {
      const lead = i === 0;
      return `
        <article class="post-card ${lead ? "post-card--lead" : ""} reveal">
          <div class="card-top">
            <span class="card-cat">${post.category}</span>
            <time datetime="${post.date}">${dateCN(post.date)}</time>
          </div>
          <h3><a href="post.html?id=${encodeURIComponent(post.id)}">${post.title}</a></h3>
          <p class="card-excerpt">${post.excerpt}</p>
          ${lead && post.quote ? `<p class="card-quote">${post.quote}<span>${post.quoteFrom || ""}</span></p>` : ""}
          <div class="card-bottom">
            <span class="card-read">${post.readTime}</span>
            <a class="card-link" href="post.html?id=${encodeURIComponent(post.id)}">展卷<span aria-hidden="true">→</span></a>
          </div>
          <span class="card-watermark" aria-hidden="true">${post.title.slice(0, 1)}</span>
        </article>`;
    }).join("");
  }

  /* ---------- 首页：诗笺 ---------- */
  function renderPoems() {
    const host = $("#poemScrolls");
    if (!host) return;
    host.innerHTML = BLOG.poems.map((poem, i) => `
      <article class="poem-scroll reveal" style="transition-delay:${i * 80}ms">
        <h3>${poem.title}</h3>
        <p class="poem-lines">${poem.lines.join("<br>")}</p>
      </article>`).join("");
  }

  /* ---------- 文集 ---------- */
  function initArchive() {
    const host = $("#archiveRoot");
    if (!host) return;

    const filtersHost = $("#filters");
    const searchInput = $("#searchInput");
    const countHost = $("#archiveCount");
    const categories = ["全部"].concat(Array.from(new Set(BLOG.essays.map((p) => p.category))));
    let activeCat = "全部";
    let query = "";

    if (filtersHost) {
      filtersHost.innerHTML = categories.map((cat) => `
        <button class="filter-btn ${cat === "全部" ? "is-active" : ""}" type="button" data-cat="${cat}" aria-pressed="${cat === "全部"}">${cat}</button>`).join("");
      filtersHost.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        activeCat = btn.dataset.cat;
        $$(".filter-btn", filtersHost).forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        render();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        query = searchInput.value.trim().toLowerCase();
        render();
      });
    }

    function render() {
      const list = BLOG.essays
        .filter((p) => activeCat === "全部" || p.category === activeCat)
        .filter((p) => {
          if (!query) return true;
          return (p.title + p.category + p.excerpt + p.content + p.tags.join("")).toLowerCase().includes(query);
        })
        .sort((a, b) => b.date.localeCompare(a.date));

      if (countHost) countHost.textContent = "共 " + list.length + " 篇";

      if (!list.length) {
        host.innerHTML = '<div class="empty-state">此间尚无文字<span>换个词，或换一页看看。</span></div>';
        return;
      }

      const years = {};
      list.forEach((p) => {
        const y = p.date.slice(0, 4);
        (years[y] = years[y] || []).push(p);
      });

      host.innerHTML = Object.keys(years).sort((a, b) => b.localeCompare(a)).map((year) => `
        <section class="archive-year">
          <h2>${year}</h2><span></span>
        </section>
        <div class="archive-list">
          ${years[year].map((p) => `
            <a class="archive-item" href="post.html?id=${encodeURIComponent(p.id)}">
              <time class="archive-date" datetime="${p.date}">${dateDot(p.date)}</time>
              <span class="archive-title">${p.title}</span>
              <span class="archive-cat">${p.category}</span>
              <span class="archive-read">${p.readTime}</span>
            </a>`).join("")}
        </div>`).join("");

      observeReveals();
    }

    render();
  }

  /* ---------- 文章页 ---------- */
  function initArticle() {
    const host = $("#articleRoot");
    if (!host) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const posts = BLOG.essays.slice().sort((a, b) => b.date.localeCompare(a.date));
    const post = posts.find((p) => p.id === id);

    if (!post) {
      host.innerHTML = `
        <section class="article-hero">
          <div class="article-head">
            <span class="article-cat">寻隐不遇</span>
            <h1 class="article-title">此页已随云去</h1>
            <p class="article-lead">你要找的文章不在此处。许是记错了名字，许是它还未写成。</p>
            <div class="article-back"><a class="btn-ink" href="essays.html">回到文集<span aria-hidden="true">→</span></a></div>
          </div>
        </section>`;
      return;
    }

    const index = posts.indexOf(post);
    const prev = posts[index + 1];
    const next = posts[index - 1];

    document.title = post.title + " · 听雨斋";
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", window.location.origin + window.location.pathname + "?id=" + encodeURIComponent(post.id));
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", window.location.origin + window.location.pathname + "?id=" + encodeURIComponent(post.id));
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", post.excerpt);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", post.title + " · 听雨斋");
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", post.excerpt);

    host.innerHTML = `
      <article>
        <header class="article-hero">
          <div class="article-head">
            <span class="article-cat">${post.category}</span>
            <h1 class="article-title">${post.title}</h1>
            <div class="article-meta">
              <time datetime="${post.date}">${dateCN(post.date)}</time>
              <i aria-hidden="true"></i>
              <span>${post.readTime}</span>
              <i aria-hidden="true"></i>
              <span>云舟</span>
            </div>
            <p class="article-lead">${post.subtitle || post.excerpt}</p>
          </div>
        </header>

        <div class="article-body">${post.content}</div>

        <div class="article-end">
          <span class="end-seal" aria-hidden="true">听雨</span>
          <p>文 / 云舟 · 听雨斋</p>
        </div>

        <div class="article-tags">
          ${post.tags.map((t) => `<span># ${t}</span>`).join("")}
        </div>

        <div class="share-row">
          <button class="share-btn" type="button" id="copyLink">复制链接</button>
          <button class="share-btn" type="button" id="printPage">打印此页</button>
        </div>

        <nav class="article-nav" aria-label="文章翻页">
          ${prev ? `<a href="post.html?id=${encodeURIComponent(prev.id)}">
            <span class="nav-label">上一篇</span>
            <span class="nav-title">${prev.title}</span>
          </a>` : `<a href="essays.html">
            <span class="nav-label">回到</span>
            <span class="nav-title">文集</span>
          </a>`}
          ${next ? `<a class="next" href="post.html?id=${encodeURIComponent(next.id)}">
            <span class="nav-label">下一篇</span>
            <span class="nav-title">${next.title}</span>
          </a>` : `<a class="next" href="essays.html">
            <span class="nav-label">回到</span>
            <span class="nav-title">文集</span>
          </a>`}
        </nav>

        <div class="article-back"><a class="link-more" href="essays.html">览尽文集<span aria-hidden="true">→</span></a></div>
      </article>`;

    const copyBtn = $("#copyLink");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const url = window.location.href;
        try {
          await navigator.clipboard.writeText(url);
        } catch (e) {
          const ta = document.createElement("textarea");
          ta.value = url;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        copyBtn.textContent = "已复制 ✓";
        setTimeout(() => { copyBtn.textContent = "复制链接"; }, 2000);
      });
    }

    const printBtn = $("#printPage");
    if (printBtn) printBtn.addEventListener("click", () => window.print());
  }

  /* ---------- 阅读进度 ---------- */
  function initProgress() {
    const bar = $("#readingProgress");
    if (!bar) return;
    function update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct + "%";
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------- 联系方式 ---------- */
  function initSiteLinks() {
    const github = BLOG.site.github;
    const email = BLOG.site.email;

    const gh = $("#githubLink");
    if (gh) {
      if (github) {
        gh.href = github;
      } else {
        gh.hidden = true;
      }
    }

    const mail = $("#emailLink");
    if (mail) {
      if (email) {
        mail.href = "mailto:" + email;
      } else {
        mail.hidden = true;
      }
    }
  }

  /* ---------- 年份 ---------- */
  function initYear() {
    $$("#year, .js-year").forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initTheme();
    initNav();
    initYear();
    initSiteLinks();
    renderFeatured();
    renderPoems();
    initArchive();
    initArticle();
    initProgress();
    initPetals();
    observeReveals();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
