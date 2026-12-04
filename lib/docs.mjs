const unquote = (value) => value.replace(/^(['"])(.*)\1$/, '$2');

const pair = (line) => {
    const at = line.indexOf(':');
    return at === -1 ? [line.trim(), ''] : [line.slice(0, at).trim(), line.slice(at + 1).trim()];
};

export function parseAction(source) {
    const action = {name: '', description: '', inputs: {}, outputs: {}};
    let section = null;
    let entry = null;

    for (const raw of source.split('\n')) {
        const line = raw.trim();
        if (!line || line.startsWith('#'))
            continue;

        const indent = raw.length - raw.trimStart().length;
        const [key, value] = pair(line);

        if (indent === 0) {
            section = key;
            entry = null;
            if (Object.hasOwn(action, key) && typeof action[key] === 'string')
                action[key] = unquote(value);
        } else if (indent === 2 && (section === 'inputs' || section === 'outputs') && !line.startsWith('-')) {
            entry = unquote(key);
            action[section][entry] = {};
        } else if (indent === 4 && entry && action[section]) {
            action[section][entry][key] = unquote(value);
        }
    }

    return action;
}

const row = (cells) => `| ${cells.join(' | ')} |`;

function inputsTable(inputs) {
    const rows = Object.entries(inputs).map(([key, spec]) =>
        row([`\`${key}\``, spec.required === 'true' ? 'yes' : 'no', spec.default ?? '', spec.description ?? '']));
    return [row(['input', 'required', 'default', 'meaning']), row(['---', '---', '---', '---']), ...rows];
}

function outputsTable(outputs) {
    const rows = Object.entries(outputs).map(([key, spec]) => row([`\`${key}\``, spec.description ?? '']));
    return [row(['output', 'meaning']), row(['---', '---']), ...rows];
}

export function renderReadme(dir, action) {
    const sections = [
        '<!-- generated from action.yml by script/docs.mjs, do not edit -->',
        '',
        `# ${dir}`,
        '',
        action.name,
        '',
        action.description,
        '',
    ];

    if (Object.keys(action.inputs).length) {
        sections.push('## Inputs', '', ...inputsTable(action.inputs), '');
    }
    if (Object.keys(action.outputs).length) {
        sections.push('## Outputs', '', ...outputsTable(action.outputs), '');
    }

    sections.push('## Usage', '', '```yaml', `- uses: radomir-dev/actions/${dir}@v1`, '```', '',
        'Pass the inputs above under `with:`; outputs are read as `steps.<id>.outputs.<name>`.', '');

    return sections.join('\n');
}
