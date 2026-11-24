// PostToolUse hook：單頁 CSS 新寫入的內容如果有寫死的顏色，提醒改用 all.css 的變數
let input = '';
process.stdin.on('data', (c) => (input += c));
process.stdin.on('end', () => {
  const ti = JSON.parse(input).tool_input || {};
  const file = (ti.file_path || '').replace(/\\/g, '/');
  if (!file.endsWith('.css') || file.endsWith('/all.css')) process.exit(0);

  // 只檢查這次新寫的文字，避免舊程式碼每次都被抓出來
  const text = ti.new_string ?? ti.content ?? (ti.edits || []).map((e) => e.new_string).join('\n');
  // (?<![-\w]) 避免把 white-space 這類屬性名當成顏色
  const re = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|(?<![-\w])(white|black|fuchsia|darkkhaki)(?![-\w])/g;
  const found = [...new Set(text.match(re) || [])];
  if (found.length) {
    console.error(`${file} 有寫死的顏色：${found.join(', ')}。請改用 all.css 的 CSS 變數，例如 var(--primary-color)。`);
    process.exit(2); // PostToolUse 的 exit 2 會把訊息回傳給 Claude
  }
});
