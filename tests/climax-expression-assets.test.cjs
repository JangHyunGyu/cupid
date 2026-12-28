const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const { readPlainMedia } = require('../scripts/lib/read-plain-media.cjs');

const root = path.resolve(__dirname, '..');
const characterIds = ['seyoun', 'yuna', 'dain', 'teacher', 'nurse', 'haeun'];
const dedicatedAssetIds = ['seyoun', 'yuna', 'dain', 'teacher', 'nurse', 'haeun', 'minsu'];
const languages = ['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'];

function read(relativePath) {
    return fs.readFileSync(path.join(root, relativePath));
}

function readImage(relativePath) {
    return readPlainMedia(path.join(root, relativePath));
}

const excluded15Plus = [
    'climax', 'ahegao', 'afterglow', 'messy_afterglow', 'oral_service',
    'undressed_shy', 'begging_lust', 'entranced', 'enduring', 'secret_enduring',
    'dominant_aroused', 'hungry_lust', 'submissive_lust', 'conflicted_pleasure',
    'overwhelmed_pleasure', 'sensitive_shiver', 'breathless_kiss',
    'forced_resist', 'forced_cry'
];

test('every romance character excludes the 19 explicit 19+ expressions in every gallery language', () => {
    const sandbox = { window: {} };
    vm.runInNewContext(read('assets/js/gallery-data.js').toString('utf8'), sandbox);

    for (const language of languages) {
        for (const charId of characterIds) {
            const list = sandbox.window.GalleryData.getCharacter(language, charId).expressions;
            for (const code of excluded15Plus) {
                assert.equal(list.includes(code), false, `${language}/${charId} must exclude ${code}`);
            }
            assert.ok(list.includes('flushed'), `${language}/${charId} must keep flushed`);
            assert.ok(list.includes('shy'), `${language}/${charId} must keep shy`);
            assert.ok(list.includes('kiss'), `${language}/${charId} must keep kiss`);
        }
    }
});

test('climax assets are valid transparent PNG and WebP files', () => {
    for (const charId of dedicatedAssetIds) {
        const png = readImage(`assets/images/characters/${charId}_climax.png`);
        const webp = readImage(`assets/images/characters/${charId}_climax.webp`);

        assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
        assert.equal(png[25], 6, `${charId} PNG must use RGBA color`);
        assert.equal(webp.subarray(0, 4).toString('ascii'), 'RIFF');
        assert.equal(webp.subarray(8, 12).toString('ascii'), 'WEBP');
        const hasAlpha = webp.includes(Buffer.from('ALPH'))
            || (webp.subarray(12, 16).toString('ascii') === 'VP8L' && (webp[24] & 0x10) !== 0);
        assert.ok(hasAlpha, `${charId} WebP must preserve transparency`);
    }
});

test('archived asset manifest preserves climax sprites while runtime FreeTalk excludes the 19 explicit codes', () => {
    const prompts = read('assets/js/prompts.js').toString('utf8');
    const sandbox = { window: {}, console };
    vm.runInNewContext(read('assets/js/freetalk-core.js').toString('utf8'), sandbox);
    vm.runInNewContext(read('assets/js/gallery-data.js').toString('utf8'), sandbox);
    vm.runInNewContext(read('assets/js/gallery-freetalk.js').toString('utf8'), sandbox);

    for (const charId of dedicatedAssetIds) {
        assert.match(prompts, new RegExp(`climax: 'assets/images/characters/${charId}_climax\\.png'`));
    }
    const core = sandbox.window.CupidFreeTalkCore;
    assert.deepEqual([...core.CUPID_15PLUS_EXCLUDED_EXPRESSIONS], excluded15Plus);
    for (const code of excluded15Plus) {
        assert.equal(core.normalizeAvailableExpression(code, ['normal', 'flushed', code]), '');
        assert.equal(core.normalizeAvailableExpression(code, ['normal', 'flushed', code], { allowExcluded15Plus: true }), code);
    }
    const gft = new sandbox.window.GalleryFreeTalk('ko', {});
    for (const charId of characterIds) {
        for (const code of excluded15Plus) {
            const expected = charId !== 'haeun';
            assert.equal(gft.CHAR_EXPRESSIONS[charId].includes(code), expected, `GalleryFreeTalk ${charId} ${code} expected=${expected}`);
        }
    }
    assert.doesNotMatch(core.buildExpressionAffinityGuidance('ko'), /climax|ahegao|forced_resist|forced_cry/);
    assert.doesNotMatch(core.buildExpressionAffinityGuidance('en'), /climax|ahegao|forced_resist|forced_cry/);
});

test('active multi-variant expression sprites remain registered in GalleryData while excluded 19+ variants are filtered out', () => {
    const sandbox = { window: {}, console };
    vm.runInNewContext(read('assets/js/gallery-data.js').toString('utf8'), sandbox);
    vm.runInNewContext(read('assets/js/freetalk-core.js').toString('utf8'), sandbox);
    vm.runInNewContext(read('assets/js/prompts.js').toString('utf8'), sandbox);

    const GalleryData = sandbox.window.GalleryData;
    for (const lang of languages) {
        for (const [charId, variantGroups] of Object.entries(GalleryData.EXPRESSION_VARIANTS)) {
            const char = GalleryData.getCharacter(lang, charId);
            for (const [baseExpr, suffixes] of Object.entries(variantGroups)) {
                assert.equal(excluded15Plus.includes(baseExpr), false, `EXPRESSION_VARIANTS must exclude ${baseExpr}`);
                const baseReq = GalleryData.getExpressionRequirement(charId, baseExpr);
                for (const suffix of suffixes) {
                    const variantCode = `${baseExpr}_${suffix}`;
                    assert.ok(char.expressions.includes(variantCode), `${lang}/${charId} missing ${variantCode}`);
                    assert.notEqual(GalleryData.getExpressionName(lang, variantCode), variantCode);
                    assert.equal(GalleryData.getExpressionRequirement(charId, variantCode), baseReq);
                }
            }
        }
    }

    // Underlying CHARACTER_EXPRESSION_VARIANTS map remains intact for archived R2 asset parity.
    for (const [charKey, exprMap] of Object.entries(sandbox.window.CHARACTER_EXPRESSION_VARIANTS)) {
        if (!['Seoyeon', 'Yuna', 'Dain', 'Teacher', 'Nurse', 'Haeun', 'Minsu'].includes(charKey)) continue;
        for (const [expr, expectedList] of Object.entries(exprMap)) {
            const seen = new Set();
            for (let i = 0; i < expectedList.length * 2; i++) {
                const picked = sandbox.window.pickCharacterExpressionVariant(charKey, expr, expectedList[0], () => ((Math.floor(i / 2) + 0.5) / expectedList.length));
                assert.ok(expectedList.includes(picked), `Unexpected variant ${picked} for ${charKey}/${expr}`);
                assert.equal(picked, expectedList[Math.floor(i / 2)]);
                seen.add(picked);
            }
            assert.equal(seen.size, expectedList.length, `Random intervals must cover all ${expectedList.length} variants for ${charKey}/${expr}`);
        }
    }
});
