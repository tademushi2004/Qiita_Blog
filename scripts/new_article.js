const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// 使い方: npm run new キーワード ["記事のタイトル"]
//   例) npm run new jirai-kaidan "動くだけのゲームを、遊べるゲームにする"
//   例) npm run new ai-gamedev_04            ← 連載は末尾に _2桁の番号
// 作られるファイル: public/YYYYMMDD_キーワード.md（日付は今日 = 書き始めた日）

const keyword = process.argv[2];
const title = process.argv[3];

const KEYWORD_RULE = /^[a-z0-9]+(-[a-z0-9]+)*(_\d{2})?$/;

if (!keyword || !KEYWORD_RULE.test(keyword)) {
  console.error('Usage: npm run new <keyword> ["記事のタイトル"]');
  console.error('  keyword: 英小文字・数字をハイフンでつなぐ（例: jirai-kaidan）。連載は末尾に _01 など');
  if (keyword) console.error(`  ✗ "${keyword}" は命名規則に合いません`);
  process.exit(1);
}

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
const basename = `${date}_${keyword}`;

const publicDir = path.join(__dirname, '..', 'public');
const filePath = path.join(publicDir, `${basename}.md`);

if (fs.existsSync(filePath)) {
  console.error(`✗ public/${basename}.md はすでにあります`);
  process.exit(1);
}

try {
  console.log(`Creating public/${basename}.md ...`);
  // shell を通さずに実行（Windows では npx.cmd）
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  console.log(execFileSync(npx, ['qiita', 'new', basename], { encoding: 'utf-8', shell: process.platform === 'win32' }));

  if (!fs.existsSync(filePath)) {
    console.error(`✗ public/${basename}.md が作られませんでした`);
    process.exit(1);
  }

  let content = fs.readFileSync(filePath, 'utf-8');

  // 未完成の記事が公開されないように private: true にする
  content = content.replace(/^private: false$/m, 'private: true');

  // タグ未設定で GitHub Actions が失敗しないように仮タグを入れる
  content = content.replace("tags:\n  - ''", "tags:\n  - 'Draft'");

  // タイトルが指定されていれば入れる（YAML の単一引用符はエスケープ）
  if (title) {
    const quoted = `'${title.replace(/'/g, "''")}'`;
    content = content.replace(/^title:.*$/m, `title: ${quoted}`);
  }

  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`✅ public/${basename}.md を作りました（private: true, tags: Draft${title ? ', title 設定済み' : ''}）`);
  console.log(`   画像名: images/${basename}-01_image.png, -02 ... の順に付けてください`);
} catch (error) {
  console.error('Error creating article:', error.message);
  process.exit(1);
}
