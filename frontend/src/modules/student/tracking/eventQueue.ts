/**
 * Sends tracking events to the server one at a time, in order.
 *
 *  - One request in flight at a time, so the server sees events in seq order.
 *  - A failed request is retried with exponential backoff and keeps the SAME seq,
 *    so a retry the server already processed is ignored instead of double counted.
 *  - Heartbeats (PROGRESS) that pile up while the network is down are coalesced:
 *    only the newest queued one is kept, because positions are absolute.
 *    Discrete events (PLAY, PAUSE, SEEK, BUFFER, ENDED) are never dropped.
 */
import type { TrackedEvent, VideoSnapshot } from "./types";

export type ErrorKind = "retry" | "drop" | "superseded" | "auth";

/** An event before the queue stamps it with the session id and sequence number. */
export type EventDraft = Omit<TrackedEvent, "sessionId" | "seq">;

export interface EventQueueOptions {
  sessionId: string;
  /** Last seq already used in this session (0 for a fresh session). */
  startSeq: number;
  send: (event: TrackedEvent) => Promise<VideoSnapshot>;
  classify: (error: unknown) => ErrorKind;
  onSnapshot: (snapshot: VideoSnapshot, event: TrackedEvent) => void;
  /** Another tab owns this lesson now; the queue has stopped. */
  onSuperseded: () => void;
  /** true after repeated failures, false again after the next success. */
  onOffline: (offline: boolean) => void;
  /** Called every time a seq is handed out, so it can be persisted. */
  onSeq?: (seq: number) => void;
  /** Called once after closeAfterDrain() when everything has been sent (or given up on). */
  onDrained?: () => void;
  sleep?: (ms: number) => Promise<void>;
  baseDelayMs?: number;
  maxDelayMs?: number;
  offlineAfterFailures?: number;
  closingMaxFailures?: number;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class EventQueue {
  private readonly opts: EventQueueOptions;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly baseDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly offlineAfterFailures: number;
  private readonly closingMaxFailures: number;

  private items: TrackedEvent[] = [];
  private seq: number;
  private sending = false; // true while items[0] is in flight or waiting to be retried
  private stopped = false;
  private closing = false;
  private failures = 0;
  private offline = false;

  constructor(opts: EventQueueOptions) {
    this.opts = opts;
    this.seq = opts.startSeq;
    this.sleep = opts.sleep ?? defaultSleep;
    this.baseDelayMs = opts.baseDelayMs ?? 1000;
    this.maxDelayMs = opts.maxDelayMs ?? 30_000;
    this.offlineAfterFailures = opts.offlineAfterFailures ?? 3;
    this.closingMaxFailures = opts.closingMaxFailures ?? 2;
  }

  /** Number of events not yet acknowledged by the server. */
  get pending(): number {
    return this.items.length;
  }

  enqueue(draft: EventDraft): void {
    if (this.stopped) return;

    const event: TrackedEvent = { ...draft, sessionId: this.opts.sessionId, seq: this.nextSeq() };

    const tail = this.items.length - 1;
    // items[0] may be in flight, so it must never be replaced.
    const replaceable = tail > 0 || (tail === 0 && !this.sending);
    if (replaceable && event.eventType === "PROGRESS" && this.items[tail].eventType === "PROGRESS") {
      this.items[tail] = event;
    } else {
      this.items.push(event);
    }

    void this.pump();
  }

  /**
   * Builds a stamped event WITHOUT queueing it. Used for the keepalive flush when the
   * page is closing; it still takes the next seq so it is newer than everything queued.
   */
  buildDirectEvent(draft: EventDraft): TrackedEvent | null {
    if (this.stopped) return null;
    return { ...draft, sessionId: this.opts.sessionId, seq: this.nextSeq() };
  }

  /** Stop accepting new events, finish sending what is queued, then report onDrained. */
  closeAfterDrain(): void {
    if (this.stopped || this.closing) return;
    this.closing = true;

    if (!this.sending) {
      if (this.items.length === 0) {
        this.finishClosing();
      } else {
        void this.pump();
      }
    }
  }

  /** Stop immediately and discard anything not yet sent. */
  stop(): void {
    this.stopped = true;
    this.items = [];
  }

  private nextSeq(): number {
    this.seq += 1;
    this.opts.onSeq?.(this.seq);
    return this.seq;
  }

  private delay(): number {
    return Math.min(this.maxDelayMs, this.baseDelayMs * 2 ** Math.max(0, this.failures - 1));
  }

  private setOffline(next: boolean): void {
    if (this.offline !== next) {
      this.offline = next;
      this.opts.onOffline(next);
    }
  }

  private finishClosing(): void {
    this.stopped = true;
    this.items = [];
    this.opts.onDrained?.();
  }

  private async pump(): Promise<void> {
    if (this.sending || this.stopped) return;
    this.sending = true;

    let closingFailures = 0;

    try {
      while (!this.stopped && this.items.length > 0) {
        const event = this.items[0];

        let snapshot: VideoSnapshot;
        try {
          snapshot = await this.opts.send(event);
        } catch (error) {
          const kind = this.opts.classify(error);

          if (kind === "superseded") {
            this.stop();
            this.opts.onSuperseded();
            return;
          }
          if (kind === "auth") {
            this.stop();
            return;
          }
          if (kind === "drop") {
            this.items.shift(); // retrying a bad request can never succeed
            continue;
          }

          // transient failure: back off, then retry the same event with the same seq
          this.failures += 1;
          if (this.failures >= this.offlineAfterFailures) this.setOffline(true);

          if (this.closing) {
            closingFailures += 1;
            if (closingFailures >= this.closingMaxFailures) break; // page is going away; give up
          }

          await this.sleep(this.delay());
          continue;
        }

        this.items.shift();
        this.failures = 0;
        closingFailures = 0;
        this.setOffline(false);
        this.opts.onSnapshot(snapshot, event);
      }
    } finally {
      this.sending = false;
    }

    if (this.closing && !this.stopped) {
      this.finishClosing();
    }
  }
}
