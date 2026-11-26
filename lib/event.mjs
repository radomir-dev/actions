export function pullNumber({explicit, event}) {
    if (explicit)
        return String(explicit);

    const number = event?.pull_request?.number ?? event?.issue?.number;
    if (!number)
        throw new Error('cannot tell which pull request this run belongs to; pass the number input');
    return String(number);
}
