export function parseAllowed(value) {
    return String(value ?? '')
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);
}

export function mayTrigger({eventName, senderType, permission, allowed}) {
    if (eventName !== 'issue_comment')
        return true;
    if (senderType === 'Bot')
        return true;
    return parseAllowed(allowed).includes(permission);
}
