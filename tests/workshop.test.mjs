import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseWorkshopText, serializeWorkshop, validateQuestions } from '../assets/js/modules/workshopFormat.js';
import { validateQuizFile } from '../assets/js/modules/dataLoader.js';
import { wrapQuestionsWithMetadata } from '../assets/js/modules/utils.js';
const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const examples = [...readme.matchAll(/```text\n([\s\S]*?)```/g)].map(m => m[1]);
test('README text examples parse with the production parser', () => {
    assert.ok(examples.length >= 6);
    examples.forEach(text => assert.ok(parseWorkshopText(text).length));
});
test('README JSON examples validate', () => {
    for (const m of readme.matchAll(/```json\n([\s\S]*?)```/g)) validateQuizFile(JSON.parse(m[1]));
});
test('each type and mixed quiz preserve every field across edit/export/reload', () => {
    const mixed = parseWorkshopText(examples.at(-1));
    assert.equal(new Set(mixed.map(q => q.type)).size, 5);
    mixed.forEach((q, i) => { q.id = 20 + i * 3; q.extra = { note: 'kept' }; q.explanation = 'First\n\nSecond = 42\n```js\nx < 2\n```'; });
    for (const questions of [...mixed.map(q => [q]), mixed]) {
        const edited = parseWorkshopText(serializeWorkshop(questions));
        edited[0].question += ' edited';
        const expected = structuredClone(questions); expected[0].question += ' edited';
        const metadata = { id: 'mixed', name: 'Mixed', language: 'IT', category: 'Test', extra: 42 };
        const file = JSON.parse(JSON.stringify(wrapQuestionsWithMetadata(edited, null, 'mixed', metadata)));
        assert.deepEqual(file.metadata, metadata);
        assert.deepEqual(validateQuizFile(file), expected);
        assert.deepEqual(parseWorkshopText(serializeWorkshop(file.questions)), expected);
    }
});
test('all catalog files remain valid and lossless', () => {
    for (const name of JSON.parse(fs.readFileSync(new URL('../data/quizzes.json', import.meta.url)))) {
        const data = JSON.parse(fs.readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
        const questions = validateQuizFile(data);
        assert.deepEqual(parseWorkshopText(serializeWorkshop(questions)), questions);
    }
});
test('invalid inputs identify the question', () => {
    for (const text of ['Only a prompt', 'Q\nb', 'Q\nb\n2', 'Q\nA\nB\n9', 'Q\nm\nA\nB\n0,9', 'Q\nm\nA\nB\n0,0', 'Q\nmatch\n[a] A\n--\nLeft = missing', 'Q\nmatch\n[a] A', 'Q\nmatch\n[a] A\n--', '@json\n{}']) {
        assert.throws(() => parseWorkshopText(text), /Q1/);
    }
    assert.throws(() => validateQuestions([{ id: 1, type: 'unknown', question: 'Q' }]), /Q1/);
});
test('numeric explanations are not mistaken for answers; no five-option limit', () => {
    assert.equal(parseWorkshopText('Q\nA\nB\n0\n2026')[0].explanation, '2026');
    assert.equal(parseWorkshopText('Q\nA\nB\nC\nD\nE\nF\n5')[0].answer, 5);
});
