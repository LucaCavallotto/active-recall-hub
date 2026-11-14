/** Shared validation for file loading, JSON editing and Workshop text. */
export function validateQuestions(questions) {
    if (!Array.isArray(questions) || !questions.length) throw new Error('Quiz must contain at least one question.');
    questions.forEach((q, i) => {
        const fail = message => { throw new Error(`Q${i + 1}${q?.id !== undefined ? ` (ID ${q.id})` : ''}: ${message}`); };
        if (!q || typeof q !== 'object') fail('Expected a question object.');
        if (!Number.isInteger(q.id) || q.id < 0) fail('id must be a non-negative integer.');
        if (typeof q.question !== 'string' || !q.question.trim()) fail('Missing question text.');
        if (!['multiple', 'multiselect', 'boolean', 'open', 'match'].includes(q.type)) fail('Unknown question type.');
        if (q.explanation !== undefined && typeof q.explanation !== 'string') fail('explanation must be text.');
        if (q.type === 'multiple' || q.type === 'multiselect') {
            if (!Array.isArray(q.options) || q.options.length < 2 || q.options.some(o => typeof o !== 'string' || !o.trim())) fail('At least two non-empty text options are required.');
            const answers = q.type === 'multiple' ? [q.answer] : q.answer;
            if (!Array.isArray(answers) || !answers.length || answers.some(a => !Number.isInteger(a) || a < 0 || a >= q.options.length)) fail('Missing answer or answer index out of range (indices start at 0).');
            if (new Set(answers).size !== answers.length) fail('Duplicate answer indices.');
        }
        if (q.type === 'boolean' && q.answer !== 0 && q.answer !== 1) fail('Boolean answer must be 0 (False) or 1 (True).');
        if (q.type === 'match') {
            if (!Array.isArray(q.options) || !q.options.length || q.options.some(o => !o || typeof o.value !== 'string' || !o.value.trim() || typeof o.text !== 'string' || !o.text.trim())) fail('Match options require non-empty value and text.');
            const values = q.options.map(o => o.value);
            if (new Set(values).size !== values.length) fail('Match option values must be unique.');
            if (!Array.isArray(q.pairs) || !q.pairs.length || q.pairs.some(p => !p || typeof p.left !== 'string' || !p.left.trim() || !values.includes(p.answer))) fail('Each match pair needs left text and an answer referencing an option value.');
        }
    });
    return questions;
}

// Imported questions use explicit JSON blocks: no inference, renumbering or loss of fields.
export const serializeWorkshop = questions => questions.map(q => `@json\n${JSON.stringify(q)}`).join('\n\n');

export function parseWorkshopText(input, startId = 1) {
    if (!Number.isInteger(startId) || startId < 0) throw new Error('Invalid Starting ID.');
    const blocks = input.trim().split(/\r?\n\s*\r?\n/);
    const questions = blocks.map((block, i) => {
        const lines = block.split(/\r?\n/).map(l => l.trim());
        const fail = message => { throw new Error(`Q${i + 1}: ${message}`); };
        if (lines[0] === '@json') {
            try { return JSON.parse(lines.slice(1).join('\n')); }
            catch (e) { fail(`Invalid @json block: ${e.message}`); }
        }
        if (lines.length < 2) fail('Incomplete block: add a type marker or options and an answer.');
        const markers = { b: 'boolean', o: 'open', m: 'multiselect', match: 'match' };
        const type = markers[lines[1].toLowerCase()] || 'multiple';
        const q = { id: startId + i, type, question: lines[0] };
        let rest = lines.slice(type === 'multiple' ? 1 : 2);
        let explanation = [];
        if (type === 'open') explanation = rest;
        else if (type === 'boolean') {
            if (!/^[01]$/.test(rest[0] || '')) fail('Missing boolean answer: use 0 (False) or 1 (True).');
            q.answer = Number(rest[0]); explanation = rest.slice(1);
        } else if (type === 'match') {
            const sep = rest.indexOf('--');
            if (sep < 0) fail("Missing '--' separator between options and pairs.");
            q.options = rest.slice(0, sep).map(l => {
                const m = l.match(/^\[([^\]]+)\]\s*(.+)$/);
                if (!m) fail('Invalid match option: use [value] text.');
                return { value: m[1], text: m[2] };
            });
            q.pairs = [];
            let inExplanation = false;
            for (const l of rest.slice(sep + 1)) {
                const m = l.match(/^(.+?)\s*(?:=|->)\s*(.+)$/);
                if (!inExplanation && !m && (l.includes('=') || l.includes('->'))) fail('Incomplete match pair: use left = value.');
                if (!inExplanation && m) q.pairs.push({ left: m[1].trim(), answer: m[2].trim() });
                else { inExplanation = true; explanation.push(l); }
            }
        } else {
            // The first numeric answer after at least two options ends the options.
            const idx = rest.findIndex((l, n) => n >= 2 && /^-?\d+(?:\s*,\s*-?\d+)*$/.test(l));
            if (idx < 0) fail('Missing answer index/indices after at least two options. Use @json for numeric options or ambiguous text.');
            q.options = rest.slice(0, idx);
            const answers = rest[idx].split(',').map(Number);
            if (type === 'multiple' && answers.length !== 1) fail('Single choice requires one answer index.');
            q.answer = type === 'multiple' ? answers[0] : answers;
            explanation = rest.slice(idx + 1);
        }
        if (explanation.length) q.explanation = explanation.join('\n');
        return q;
    });
    return validateQuestions(questions);
}
