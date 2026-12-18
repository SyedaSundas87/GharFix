import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function searchFiles(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      searchFiles(fullPath);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.js')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        if (line.includes('fetch(') || line.includes('axios') || line.includes('http://') || line.includes('https://') || line.includes('.run.app')) {
          console.log(`${path.relative(__dirname, fullPath)}:L${idx + 1}: ${line.trim()}`);
        }
      });
    }
  }
}

searchFiles(path.join(__dirname, 'src'));
