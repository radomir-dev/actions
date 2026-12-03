const HEADER = /^(\w+)(?:\(([^)]*)\))?(!)?:\s(.+)$/;

const bullet = ({scope, subject}) => `- ${scope ? `**${scope}:** ` : ''}${subject}`;

export function parseCommits(log) {
    return log.split('\0')
        .map((message) => message.trim())
        .filter(Boolean)
        .map((message) => {
            const [header, ...body] = message.split('\n');
            const [, type = '', scope, bang, subject = header] = header.match(HEADER) ?? [];
            return {type, scope, subject, breaking: Boolean(bang) || /^BREAKING[ -]CHANGE:/m.test(body.join('\n'))};
        });
}

export function releaseType(commits) {
    if (commits.some((commit) => commit.breaking))
        return 'major';
    if (commits.some((commit) => commit.type === 'feat'))
        return 'minor';
    if (commits.some((commit) => commit.type === 'fix' || commit.type === 'perf'))
        return 'patch';
    return null;
}

export function nextVersion(version, type) {
    const [major, minor, patch] = version.split('.').map(Number);
    if (type === 'major')
        return `${major + 1}.0.0`;
    if (type === 'minor')
        return `${major}.${minor + 1}.0`;
    return `${major}.${minor}.${patch + 1}`;
}

export function changelog(commits) {
    const lines = [];
    const sections = [
        ['Breaking changes', commits.filter((commit) => commit.breaking)],
        ['Changes', commits.filter((commit) => !commit.breaking)],
    ];
    for (const [title, group] of sections) {
        if (!group.length)
            continue;
        if (lines.length)
            lines.push('');
        lines.push(`### ${title}`, ...group.map(bullet));
    }
    return lines.join('\n');
}
