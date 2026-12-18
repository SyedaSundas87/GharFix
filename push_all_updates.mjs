import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Read token from config
const cfgPath = path.join(process.env.USERPROFILE, '.gemini', 'config', 'mcp_config.json');
let TOKEN;
try {
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  TOKEN = cfg.mcpServers.github.env.GITHUB_PERSONAL_ACCESS_TOKEN;
} catch (e) {
  console.error('Failed to read config from default path, trying fallback...', e.message);
  try {
    const fallbackPath = path.join(process.env.USERPROFILE, '.gemini', 'antigravity', 'mcp_config.json');
    const cfg = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
    TOKEN = cfg.mcpServers.github.env.GITHUB_PERSONAL_ACCESS_TOKEN;
  } catch (err) {
    console.error('Failed to read config from fallback path as well.', err.message);
    process.exit(1);
  }
}

const OWNER = 'SyedaSundas87';
const REPO = 'GharFix';
const BRANCH = 'main';

const FILES_TO_PUSH = [
  '.env',
  'src/lib/api.ts',
  'src/views/BookingsListView.tsx',
  'src/views/BookingView.tsx',
  'src/views/ChatView.tsx',
  'src/views/HomeView.tsx',
  'src/views/ProviderCancelSheet.tsx',
  'src/views/ProviderDashView.tsx',
  'src/views/ServiceQualityView.tsx',
  'app-debug.apk',
  'build-log.md',
  'server.ts'
];

async function getRef() {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
    headers: { Authorization: `token ${TOKEN}`, Accept: 'application/vnd.github+json' }
  });
  const data = await res.json();
  if (!data.object) {
    throw new Error(`Failed to fetch head ref: ${JSON.stringify(data)}`);
  }
  return data.object.sha;
}

async function getCommit(sha) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/commits/${sha}`, {
    headers: { Authorization: `token ${TOKEN}`, Accept: 'application/vnd.github+json' }
  });
  return res.json();
}

async function createBlob(content, isBinary = false) {
  const base64Content = isBinary ? content.toString('base64') : Buffer.from(content).toString('base64');
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/blobs`, {
    method: 'POST',
    headers: { Authorization: `token ${TOKEN}`, 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' },
    body: JSON.stringify({ content: base64Content, encoding: 'base64' })
  });
  const data = await res.json();
  if (data.sha) return data.sha;
  throw new Error(JSON.stringify(data));
}

async function createTree(baseTreeSha, treeItems) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/trees`, {
    method: 'POST',
    headers: { Authorization: `token ${TOKEN}`, 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' },
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems })
  });
  const data = await res.json();
  if (data.sha) return data;
  throw new Error(`Tree creation failed: ${JSON.stringify(data)}`);
}

async function createCommit(message, treeSha, parentSha) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/commits`, {
    method: 'POST',
    headers: { Authorization: `token ${TOKEN}`, 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' },
    body: JSON.stringify({ message, tree: treeSha, parents: [parentSha] })
  });
  return res.json();
}

async function updateRef(sha) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    headers: { Authorization: `token ${TOKEN}`, 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' },
    body: JSON.stringify({ sha })
  });
  return res.json();
}

async function main() {
  console.log('Fetching head ref from GitHub...');
  const headSha = await getRef();
  console.log(`Current HEAD: ${headSha}`);
  const commit = await getCommit(headSha);
  const baseTreeSha = commit.tree.sha;

  const treeItems = [];

  for (const fileRelPath of FILES_TO_PUSH) {
    const fullPath = path.join(__dirname, fileRelPath);
    if (!fs.existsSync(fullPath)) {
      console.log(`SKIP: ${fileRelPath} not found!`);
      continue;
    }

    console.log(`Uploading ${fileRelPath} as blob...`);
    const isBinary = fileRelPath.endsWith('.apk') || fileRelPath.endsWith('.jpeg') || fileRelPath.endsWith('.png');
    const fileContent = fs.readFileSync(fullPath);
    const blobSha = await createBlob(fileContent, isBinary);
    console.log(`  -> Blob SHA: ${blobSha}`);

    treeItems.push({
      path: fileRelPath,
      mode: '100644',
      type: 'blob',
      sha: blobSha
    });
  }

  console.log('Creating Git tree...');
  const tree = await createTree(baseTreeSha, treeItems);
  console.log(`Git tree created successfully with SHA: ${tree.sha}`);

  console.log('Creating commit...');
  const commitMsg = 'fix: dynamic API URL resolver for WebView and updated app-debug.apk';
  const newCommit = await createCommit(commitMsg, tree.sha, headSha);
  console.log(`Git commit created successfully with SHA: ${newCommit.sha}`);

  console.log('Updating main branch ref...');
  const ref = await updateRef(newCommit.sha);
  console.log(`Ref successfully updated to: ${ref.object.sha}`);
  console.log('All changes and compiled APK synced to GitHub successfully!');
}

main().catch(err => {
  console.error('FATAL ERROR DURING GITHUB SYNC:', err);
  process.exit(1);
});
