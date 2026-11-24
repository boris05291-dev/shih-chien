---
name: publish
description: 把改動 commit 並推到 GitHub Pages（本機 master 推到遠端 main）
disable-model-invocation: true
---

依序執行，每一步都不能跳過：

1. 執行 `git status` 和 `git diff --stat`，用繁體中文列出「改了哪些檔案、各改了什麼」。
2. 擬一則繁體中文的 commit 訊息給使用者看，**停下來等使用者同意**。沒有明確同意就不要繼續。
3. 同意後只 `git add` 列出的那些檔案（不要用 `git add -A`），然後 commit。
4. 推送：`git push origin master:main`（GitHub Pages 從 main 發布，本機分支是 master）。
5. 回報 push 結果，附上網址 https://boris05291-dev.github.io/shih-chien/ ，提醒 Pages 通常要等一兩分鐘才會更新。

如果 push 被拒（遠端有新的 commit），先 `git pull origin main` 合併，把衝突或合併結果告訴使用者，不要用 `--force`。
