export const markerLine = (id) => `<!-- ${id || 'pr-slots'} -->`;

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const TOGGLE_ITEM = /^- \[([xX ])\] <!-- toggle:([\w.-]+) -->/gm;

const slotRegex = (slot) =>
    new RegExp(`(<!-- slot:${escape(slot)} -->)[\\s\\S]*?(<!-- /slot:${escape(slot)} -->)`);

export function replaceSlot(body, slot, text) {
    const pattern = slotRegex(slot);
    if (!pattern.test(body))
        throw new Error(`no slot:${slot}`);
    return body.replace(pattern, (_, begin, end) => `${begin}\n\n${text}\n\n${end}`);
}

export function parseToggles(body) {
    const state = {};
    for (const [, box, id] of body.matchAll(TOGGLE_ITEM))
        state[id] = box !== ' ';
    return state;
}

export function tickToggles(body, ids) {
    for (const id of ids) {
        const pattern = new RegExp(`^- \\[[xX ]\\] <!-- toggle:${escape(id)} -->`, 'm');
        body = body.replace(pattern, `- [x] <!-- toggle:${id} -->`);
    }
    return body;
}

export const unticked = (state) => Object.keys(state).filter((id) => !state[id]);

export const flippedBetween = (before, after) =>
    Object.keys(after).filter((id) => id in before && before[id] !== after[id]);
