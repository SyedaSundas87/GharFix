import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const cfgPath = path.join(process.env.USERPROFILE, '.gemini', 'config', 'mcp_config.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const TOKEN = cfg.mcpServers.github.env.GITHUB_PERSONAL_ACCESS_TOKEN;

const OWNER = 'SyedaSundas87';
const REPO = 'khidmatgar';
const BRANCH = 'main';

const FILES_TO_PUSH = [
  'src/views/BookingsListView.tsx',
  'src/App.tsx',
  'src/views/MatchView.tsx',
  'src/views/ProviderLoginView.tsx',
  'src/views/WelcomeView.tsx',
  'src/lib/transformer.ts',
  'public/cleaner.jpeg',
  'server.ts'
];

const COMMIT_MESSAGE = 'feat: add local cleaner image to landing page and update WelcomeView';

async function getRef() {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
    headers: { Authorization: `token ${TOKEN}`, Accept: 'application/vnd.github+json' }
  });
  const data = await res.json();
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
  return data.sha;
}

async function createTree(baseTreeSha, treeItems) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/trees`, {
    method: 'POST',
    headers: { Authorization: `token ${TOKEN}`, 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' },
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems })
  });
  return res.json();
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
  console.log('Pushing updated files to GitHub...');
  const headSha = await getRef();
  console.log(`Current HEAD: ${headSha}`);
  const commit = await getCommit(headSha);
  const baseTreeSha = commit.tree.sha;

  const treeItems = [];
  for (const filePath of FILES_TO_PUSH) {
    const fullPath = path.join(__dirname, filePath);
    if (!fs.existsSync(fullPath)) { console.log(`SKIP: ${filePath} not found`); continue; }
    
    const isBinary = filePath.endsWith('.jpeg') || filePath.endsWith('.png') || filePath.endsWith('.gif') || filePath.endsWith('.ico');
    const content = fs.readFileSync(fullPath, isBinary ? null : 'utf8');
    
    console.log(`Uploading ${filePath} (${content.length} bytes, binary: ${isBinary})...`);
    const blobSha = await createBlob(content, isBinary);
    treeItems.push({ path: filePath, mode: '100644', type: 'blob', sha: blobSha });
    console.log(`  -> blob ${blobSha.substring(0, 8)}`);
  }

  const tree = await createTree(baseTreeSha, treeItems);
  console.log(`Tree: ${tree.sha.substring(0, 8)}`);
  const newCommit = await createCommit(COMMIT_MESSAGE, tree.sha, headSha);
  console.log(`Commit: ${newCommit.sha.substring(0, 8)}`);
  const ref = await updateRef(newCommit.sha);
  console.log(`Ref updated: ${ref.object.sha.substring(0, 8)}`);
  console.log(`\nDone! https://github.com/${OWNER}/${REPO}`);
}

main().catch(err => { console.error('FATAL:', err); process.exit(1); });
