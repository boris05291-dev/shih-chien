// PreToolUse hook：擋下對「不要動的地方」的修改（規則見 CLAUDE.md）
const path = require('path');

let input = '';
process.stdin.on('data', (c) => (input += c));
process.stdin.on('end', () => {
  const file = (JSON.parse(input).tool_input || {}).file_path || '';
  if (!file) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const rel = path.relative(root, path.resolve(root, file)).replace(/\\/g, '/');

  const blocked = [
    /^(0917|1001|練習)\//,              // 上課練習
    /^(site\/)?(p|m)\//,                // 素材資料夾
    /^練習\.(html|css)$/,
    /^(site\/)?(jsconfig|\.phcode)\.json$/, // Phoenix Code 自動產生
    /^\.\.\/輕量化(\/|$)/,              // 壓縮版，要改原始碼
  ];
  if (blocked.some((r) => r.test(rel))) {
    console.error(`「${rel}」在 CLAUDE.md 的「不要動的地方」清單裡，禁止修改。`);
    process.exit(2); // exit 2 = 擋下這次工具呼叫，訊息回傳給 Claude
  }
});
