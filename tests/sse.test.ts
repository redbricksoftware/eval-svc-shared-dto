import { describe, expect, it, jest } from '@jest/globals';
import { parseSseStream } from '../src/client/sse.js';
import { EvalRunCellStatusENUM } from '../src/types/enums.js';

function streamFromChunks(chunks: Array<string | Uint8Array>, onCancel?: () => void): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(typeof chunk === 'string' ? encoder.encode(chunk) : chunk);
      }
      controller.close();
    },
    cancel() {
      onCancel?.();
    },
  });
}

describe('parseSseStream', () => {
  it('parses multi-line data, CRLF/LF delimiters, comments, and trailing frame without blank line', async () => {
    const body = streamFromChunks([
      ': heartbeat\r\n\r\n',
      'data: {"type":"cell.status",\n',
      `data: "cellId":"c-1","status":"${EvalRunCellStatusENUM.RUNNING}"}\n\n`,
      'data:{"type":"log","message":"no-space"}\r\n\r\n',
      'data: {not json}\n\n',
      'data: {"noType":true}\n\n',
      ': another comment\n\n',
      'data: {"type":"run.completed","status":"COMPLETED"}',
    ]);

    const events: unknown[] = [];
    for await (const ev of parseSseStream(body)) {
      events.push(ev);
    }

    expect(events).toEqual([
      { type: 'cell.status', cellId: 'c-1', status: EvalRunCellStatusENUM.RUNNING },
      { type: 'log', message: 'no-space' },
      { type: 'run.completed', status: 'COMPLETED' },
    ]);
  });

  it('handles multibyte UTF-8 characters split across chunks', async () => {
    const encoder = new TextEncoder();
    const bytes = encoder.encode('data: {"type":"log","message":"héllo 🚀"}\n\n');
    const splitAt = bytes.indexOf(0xf0) + 2; // split inside 4-byte emoji
    const body = streamFromChunks([bytes.slice(0, splitAt), bytes.slice(splitAt)]);

    const events: unknown[] = [];
    for await (const ev of parseSseStream(body)) {
      events.push(ev);
    }
    expect(events).toEqual([{ type: 'log', message: 'héllo 🚀' }]);
  });

  it('cancels the underlying reader on early consumer break', async () => {
    const onCancel = jest.fn();
    const body = streamFromChunks(
      [
        'data: {"type":"cell.status","cellId":"1"}\n\n',
        'data: {"type":"cell.status","cellId":"2"}\n\n',
      ],
      onCancel,
    );

    const seen: unknown[] = [];
    for await (const ev of parseSseStream(body)) {
      seen.push(ev);
      break;
    }

    expect(seen).toHaveLength(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('throws when SSE buffer exceeds maximum allowed size', async () => {
    const huge = 'data: ' + 'x'.repeat(1024 * 1024 + 10);
    const body = streamFromChunks([huge]);

    const iterate = async () => {
      for await (const _ev of parseSseStream(body)) {
        void _ev;
      }
    };

    await expect(iterate()).rejects.toThrow(/exceeded maximum size/);
  });
});
