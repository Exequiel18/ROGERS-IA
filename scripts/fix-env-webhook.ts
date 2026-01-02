import fs from 'fs';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env.local');
let content = fs.readFileSync(envPath, 'utf8');

// Remove any existing N8N_WEBHOOK_URL lines or merged ones
content = content.replace(/N8N_WEBHOOK_URL=https:\/\/exequiel999\.app\.n8n\.cloud\/webhook\/[^\s]*/g, '');

// Clean up any double newlines or trailing whitespace
content = content.trim();

// Append the correct one
content += '\n\n# Antigravity Dynamic Webhook\nN8N_WEBHOOK_URL=https://exequiel999.app.n8n.cloud/webhook/supervisor-antigravedad\n';

fs.writeFileSync(envPath, content);
console.log('✅ .env.local actualizado con el Webhook correcto.');
