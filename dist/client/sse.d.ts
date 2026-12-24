import type { EvalSseEvent } from '../types/dtos.js';
/**
 * Parses a standard Server-Sent Events byte stream into typed `EvalSseEvent`
 * objects. Ignores comment heartbeat lines (`: ping`).
 */
export declare function parseSseStream(body: ReadableStream<Uint8Array>): AsyncGenerator<EvalSseEvent>;
