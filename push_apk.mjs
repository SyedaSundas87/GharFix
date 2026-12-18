import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const cfgPath = path.join(process.env.USERPROFILE, '.gemini', 'config', 'mcp_config.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const TOKEN = cfg.mcpServers.github.env.GITHUB_PERSONAL_ACCESS_TOKEN;

const OWNER = 'SyedaSundas87';
const REPO = 'GharFix';
const BRANCH = 'main';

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
  if (data.sha) return data.sha;
  throw new Error(JSON.stringify(data));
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
  const apkPath = path.join(__dirname, 'android/app/build/outputs/apk/debug/app-debug.apk');
  if (!fs.existsSync(apkPath)) {
    console.error('APK file not found!');
    process.exit(1);
  }
  
  console.log('Reading APK file...');
  const content = fs.readFileSync(apkPath);
  
  console.log('Fetching head ref...');
  const headSha = await getRef();
  const commit = await getCommit(headSha);
  const baseTreeSha = commit.tree.sha;
  
  console.log('Uploading APK as blob...');
  const blobSha = await createBlob(content, true);
  console.log(`Blob created: ${blobSha}`);
  
  console.log('Reading build-log.md...');
  const logContent = fs.readFileSync(path.join(__dirname, 'build-log.md'), 'utf8');
  console.log('Uploading build-log.md as blob...');
  const logBlobSha = await createBlob(logContent, false);
  console.log(`Log Blob created: ${logBlobSha}`);
  
  const treeItems = [
    { path: 'app-debug.apk', mode: '100644', type: 'blob', sha: blobSha },
    { path: 'build-log.md', mode: '100644', type: 'blob', sha: logBlobSha }
  ];
  
  console.log('Creating tree...');
  const tree = await createTree(baseTreeSha, treeItems);
  
  console.log('Creating commit...');
  const newCommit = await createCommit('build: add compiled android debug APK', tree.sha, headSha);
  
  console.log('Updating ref...');
  const ref = await updateRef(newCommit.sha);
  console.log(`Ref updated to: ${ref.object.sha}`);
  console.log(`Successfully uploaded APK to GitHub!`);
}

main().catch(err => { console.error('FATAL:', err); process.exit(1); });
