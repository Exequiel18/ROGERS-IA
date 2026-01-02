import { writeFileSync, readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const envPath = resolve(process.cwd(), '.env.local');

// 1. Read existing or define base
let content = '';
try {
    if (existsSync(envPath)) {
        content = readFileSync(envPath, 'utf-8');
    }
} catch (e) {
    console.log('Creating new .env.local');
}

// 2. Define the new keys map
const newKeys: Record<string, string> = {
    'MERCADOPAGO_ACCESS_TOKEN': 'APP_USR-4685952293639992-122917-e4a71b428445ed3db8484bd266754a3c-246973269',
    'MERCADOPAGO_PUBLIC_KEY': 'APP_USR-e639345c-03c7-4237-814a-71124b18c9c8',
    'MERCADOPAGO_APP_ID': '4685952293639992',
    'MERCADOPAGO_USER_ID': '246973269',
    'WHATSAPP_ACCESS_TOKEN': 'EAASVv26zmLABQRxUznNBY5ZBc6lJAdgrlIBYIrxgUtHyB4cGmM3fV2ZCFgHTpYTuscuGfbVHZBIJWV3K4GB6GLZB4UZA5vk5XfbkLAi2zcwDRrjumBgoJ6kCM3YgdzrvgtJ8H0lj95aPx0Ft8vLtM6r7zWOeDtFZCSQlxq6KiIjuremDt0f8aBlUQPSOOCTPuysxmmO8CZCnfDzBxjQRFQjLUZC9zjDBX8CZB7rie',
    'WHATSAPP_PHONE_NUMBER_ID': '878976891970194',
    'META_APP_SECRET': '43b8fe5066e292d04160e3cd5f907797',
    'META_APP_ID': '1483507793139191',
    // Ensure Supabase keys are preserved
    'NEXT_PUBLIC_SUPABASE_URL': 'https://phcfmhxlixdogveondji.supabase.co',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBoY2ZtaHhsaXhkb2d2ZW9uZGppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1ODYwNzcsImV4cCI6MjA4MDE2MjA3N30.YMHYRA16QOt2pBRpx09EpfIEw5uCKdLA7RqAbrASmy8',
    'SUPABASE_SERVICE_ROLE_KEY': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBoY2ZtaHhsaXhkb2d2ZW9uZGppIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDU4NjA3NywiZXhwIjoyMDgwMTYyMDc3fQ.xYKb_yoQEqozQzHv0uwTUSJEp5Q4YAjWwKw3QMKI7Hk'
};

// 3. Update lines logic
let lines = content.split('\n');
const keysUpdated = new Set<string>();

const newLines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return line;

    const [key] = trimmed.split('=');
    if (newKeys[key]) {
        keysUpdated.add(key);
        return `${key}=${newKeys[key]}`;
    }
    return line;
});

// 4. Append missing keys
Object.entries(newKeys).forEach(([key, value]) => {
    if (!keysUpdated.has(key)) {
        newLines.push(`${key}=${value}`);
    }
});

// 5. Write back
writeFileSync(envPath, newLines.join('\n'));
console.log('✅ .env.local updated successfully via Node.js script.');
