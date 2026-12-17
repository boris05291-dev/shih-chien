// ===================== App 版互動（app.html）=====================
// 1. 依網址 # 切換畫面（#home、#people、#founder…）
// 2. 搜尋 App 內所有文字
// 3. 深色模式開關（跟全站共用同一個 localStorage 設定）

document.addEventListener("DOMContentLoaded", () => {
    const views = document.querySelectorAll(".view"); // 所有畫面
    const tabs = document.querySelectorAll(".app-tabs a"); // 底部分頁按鈕
    const title = document.getElementById("app-title"); // 上方標題文字
    const back = document.querySelector(".app-back"); // 返回鍵
    const main = document.getElementById("app-main");
    const input = document.getElementById("app-q"); // 搜尋輸入框

    // ---------- 1. 切換畫面 ----------
    // 為什麼用網址 #：按手機的「上一頁」也能回到上一個畫面，網址也能分享
    function show() {
        const id = location.hash.slice(1) || "home"; // 去掉 #；沒有就是首頁
        // 找不到這個畫面（例如亂打網址）→ 回首頁
        const view = document.getElementById(id);
        const target = view && view.classList.contains("view") ? view : document.getElementById("home");

        // 只讓目標畫面加上 is-active（CSS 只顯示 is-active）
        views.forEach((v) => v.classList.toggle("is-active", v === target));

        // 上方標題換成這個畫面的 data-title；網頁分頁標題也一起換
        title.textContent = target.dataset.title;
        document.title = target.dataset.title + "｜實踐大學高雄校區 App";

        // 人物詳細頁（有 data-back）才顯示返回鍵
        back.hidden = !target.hasAttribute("data-back");

        // 底部分頁：data-tab 一樣的那顆標成「目前頁面」
        tabs.forEach((tab) => {
            if (tab.dataset.tab === target.dataset.tab) {
                tab.setAttribute("aria-current", "page");
            } else {
                tab.removeAttribute("aria-current");
            }
        });

        // 每次換畫面都回到最上面，像真的 App 換頁
        window.scrollTo(0, 0);
    }

    // hashchange = 網址 # 後面改變時（點連結、按上一頁都會觸發）
    window.addEventListener("hashchange", () => {
        show();
        // 焦點移到內容區 → 用鍵盤或螢幕閱讀器的人知道畫面換了
        // preventScroll → 移焦點時不要亂捲
        main.focus({ preventScroll: true });
        // 搜尋頁：直接把游標放進輸入框
        if (location.hash === "#search") input.focus();
    });

    // 返回鍵是 <a href="#people">，點了網址變 #people → 上面的 hashchange 自動回到列表，不用另外寫

    // ---------- 2. 搜尋 ----------
    const results = document.getElementById("app-results");
    const hint = document.getElementById("app-search-hint");

    // 先把所有可搜尋的文字整理成一個清單：{ 文字, 在哪個畫面, 畫面名稱 }
    // 只抓段落、清單項目、摘要標題；搜尋頁和更多頁自己不算
    const index = [];
    views.forEach((v) => {
        if (v.id === "search" || v.id === "more") return;
        v.querySelectorAll("p, li, summary, .app-list span").forEach((el) => {
            // 清單裡如果還有清單，外層會重複 → 跳過有子清單的項目
            if (el.querySelector("ul, ol")) return;
            const text = el.textContent.replace(/\s+/g, " ").trim(); // 多個空白變一個
            if (text) index.push({ text, id: v.id, place: v.dataset.title });
        });
    });

    // 把文字中的 < > & 換掉，避免被當成 HTML（安全）
    function escapeHTML(s) {
        return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    }

    input.addEventListener("input", () => {
        const q = input.value.trim();
        results.innerHTML = ""; // 先清空上次的結果

        if (!q) {
            hint.textContent = "可以搜尋這個 App 裡的所有內容。";
            return;
        }

        // 不分大小寫比對
        const found = index.filter((item) => item.text.toLowerCase().includes(q.toLowerCase()));

        if (found.length === 0) {
            hint.textContent = "找不到「" + q + "」，換個關鍵字試試，例如人名或年份。";
            return;
        }
        hint.textContent = "找到 " + found.length + " 筆結果";

        // 最多顯示 30 筆，避免畫面太長
        found.slice(0, 30).forEach((item) => {
            // 太長的文字只取關鍵字附近 60 個字
            const pos = item.text.toLowerCase().indexOf(q.toLowerCase());
            const start = Math.max(0, pos - 20);
            let snippet = item.text.slice(start, start + 60);
            if (start > 0) snippet = "…" + snippet;
            if (start + 60 < item.text.length) snippet += "…";

            // 用 <mark> 把關鍵字標出來（先跳脫 HTML，再加標記）
            const safe = escapeHTML(snippet);
            const safeQ = escapeHTML(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // 正規表達式特殊字元要跳脫
            const marked = safe.replace(new RegExp(safeQ, "gi"), (m) => "<mark>" + m + "</mark>");

            const li = document.createElement("li");
            li.innerHTML = '<a href="#' + item.id + '"><small>' + escapeHTML(item.place) + "</small><span>" + marked + "</span></a>";
            results.appendChild(li);
        });
    });

    // ---------- 3. 深色模式 ----------
    // <head> 已先設好 data-theme，這裡只負責按鈕
    const themeBtn = document.querySelector(".app-theme");
    const root = document.documentElement;
    function syncTheme() {
        themeBtn.setAttribute("aria-pressed", root.dataset.theme === "dark" ? "true" : "false");
    }
    themeBtn.addEventListener("click", () => {
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        try {
            localStorage.setItem("theme", root.dataset.theme); // 記住設定，跟完整網站共用
        } catch (e) {
            // 無痕模式可能不能存，就不存
        }
        syncTheme();
    });
    syncTheme();

    // 一打開就依網址顯示畫面
    show();
});
