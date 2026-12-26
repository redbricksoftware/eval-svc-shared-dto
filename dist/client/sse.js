const MAX_SSE_BUFFER_CHARS = 1 * 1024 * 1024;
/**
 * Parses a standard Server-Sent Events byte stream into typed `EvalSseEvent`
 * objects. Ignores comment heartbeat lines (`: ping`).
 */
export async function* parseSseStream(body) {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let completed = false;
    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) {
                completed = true;
                break;
            }
            buffer += decoder.decode(value, { stream: true });
            if (buffer.length > MAX_SSE_BUFFER_CHARS) {
                throw new Error(`SSE event buffer exceeded maximum size of ${MAX_SSE_BUFFER_CHARS} characters`);
            }
            let boundary = findEventBoundary(buffer);
            while (boundary !== null) {
                const block = buffer.slice(0, boundary.index);
                buffer = buffer.slice(boundary.index + boundary.length);
                const event = parseSseBlock(block);
                if (event !== null)
                    yield event;
                boundary = findEventBoundary(buffer);
            }
        }
        buffer += decoder.decode();
        if (buffer.trim() !== '') {
            const event = parseSseBlock(buffer);
            if (event !== null)
                yield event;
        }
    }
    finally {
        if (!completed) {
            await reader.cancel().catch(() => undefined);
        }
        reader.releaseLock();
    }
}
function findEventBoundary(buf) {
    const lf = buf.indexOf('\n\n');
    const crlf = buf.indexOf('\r\n\r\n');
    if (lf === -1 && crlf === -1)
        return null;
    if (lf === -1)
        return { index: crlf, length: 4 };
    if (crlf === -1)
        return { index: lf, length: 2 };
    return crlf < lf ? { index: crlf, length: 4 } : { index: lf, length: 2 };
}
function parseSseBlock(block) {
    const dataLines = [];
    for (const rawLine of block.split(/\r?\n/)) {
        if (rawLine === '' || rawLine.startsWith(':'))
            continue;
        if (rawLine.startsWith('data:')) {
            const val = rawLine.slice(5);
            dataLines.push(val.startsWith(' ') ? val.slice(1) : val);
        }
    }
    if (dataLines.length === 0)
        return null;
    const payload = dataLines.join('\n');
    try {
        const parsed = JSON.parse(payload);
        if (parsed && typeof parsed === 'object' && 'type' in parsed) {
            return parsed;
        }
        return null;
    }
    catch {
        return null;
    }
}
