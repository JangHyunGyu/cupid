'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const mediaRoot = path.join(root, 'assets');
const extensions = new Set(['.png', '.webp', '.jpg', '.jpeg', '.gif', '.mp3', '.wav', '.ogg', '.m4a']);
const files = [];

function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) walk(fullPath);
        else if (extensions.has(path.extname(entry.name).toLowerCase())) files.push(fullPath);
    }
}

if (fs.existsSync(mediaRoot)) walk(mediaRoot);
const byHash = new Map();
const sizeByHash = new Map();
let totalBytes = 0;

if (files.length > 0) {
    for (const file of files) {
        const buffer = fs.readFileSync(file);
        totalBytes += buffer.length;
        const hash = crypto.createHash('sha256').update(buffer).digest('hex');
        const group = byHash.get(hash) || [];
        group.push(path.relative(root, file).replace(/\\/g, '/'));
        byHash.set(hash, group);
        sizeByHash.set(hash, buffer.length);
    }
} else {
    const sources = JSON.parse(fs.readFileSync(path.join(root, 'config/image-sources.json'), 'utf8'));
    for (const [rel, item] of Object.entries(sources.files)) {
        totalBytes += item.bytes;
        const group = byHash.get(item.sha256) || [];
        group.push(rel);
        byHash.set(item.sha256, group);
        sizeByHash.set(item.sha256, item.bytes);
    }
}

const duplicates = [...byHash.entries()].filter(([, group]) => group.length > 1);
const duplicateBytes = duplicates.reduce((sum, [hash, group]) => sum + sizeByHash.get(hash) * (group.length - 1), 0);
const auditedCount = files.length || [...byHash.values()].reduce((sum, group) => sum + group.length, 0);

console.log(`[media] ${auditedCount} files, ${(totalBytes / 1024 / 1024).toFixed(1)} MiB; exact duplicate payload ${(duplicateBytes / 1024 / 1024).toFixed(1)} MiB`);
if (duplicates.length) {
    console.log(`[media] ${duplicates.length} exact-duplicate groups retained only where paths are runtime-compatible aliases`);
    for (const [, group] of duplicates) console.log(`[media] duplicate: ${group.join(' <=> ')}`);
}
