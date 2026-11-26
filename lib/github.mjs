export function client({apiUrl = 'https://api.github.com', token}) {
    return async function call(path, init = {}) {
        const response = await fetch(`${apiUrl}${path}`, {
            ...init,
            headers: {
                accept: 'application/vnd.github+json',
                authorization: `Bearer ${token}`,
                'content-type': 'application/json',
                ...init.headers,
            },
        });
        if (!response.ok)
            throw new Error(`${init.method ?? 'GET'} ${path} returned ${response.status}: ${await response.text()}`);
        return response.status === 204 ? null : response.json();
    };
}

export async function stickyComment(call, {owner, repo, number, marker}) {
    for (let page = 1; ; page += 1) {
        const batch = await call(`/repos/${owner}/${repo}/issues/${number}/comments?per_page=100&page=${page}`);
        const found = batch.find((comment) => comment.body.includes(marker));
        if (found)
            return found;
        if (batch.length < 100)
            return null;
    }
}
