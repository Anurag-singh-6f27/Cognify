/**
 * Turns the YouTube player's behaviour into the tracking events the server understands.
 * No React in here, so it can be driven by a mock player and a fake clock in tests.
 *
 * What it does (design section 7):
 *  - PLAY when playback starts or resumes, PAUSE (debounced) when it stops.
 *  - The IFrame API has no seek event, so while playing it polls every 500 ms and compares
 *    the real position with the EXPECTED one (last position + elapsed x playback rate).
 *    A difference of more than 2 s is a seek: one SEEK event with where playback was
 *    (fromTime) and where it landed (currentTime). It also checks on every state change,
 *    which catches seeks made while paused.
 *  - Buffering freezes the expected position, so a slow network is never mistaken for a
 *    rewind. When it ends a BUFFER event carries the stall length. A quality change shows
 *    up as buffering too, so it is never counted as a pause or a seek.
 *  - A PROGRESS heartbeat every 10 s while playing.
 *  - At the end: PROGRESS to the end position, then ENDED. The server decides completion.
 */
import { YT_STATE } from "./youtubeApi";
import type { TrackedEventType } from "./types";

/** The slice of the YouTube player the tracker reads. */
export interface PlayerLike {
  getCurrentTime(): number;
  getDuration(): number;
  getPlaybackRate(): number;
}

export interface Clock {
  now(): number;
  setInterval(fn: () => void, ms: number): number;
  clearInterval(id: number): void;
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number): void;
}

export const realClock: Clock = {
  now: () => Date.now(),
  setInterval: (fn, ms) => globalThis.setInterval(fn, ms) as unknown as number,
  clearInterval: (id) => globalThis.clearInterval(id),
  setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms) as unknown as number,
  clearTimeout: (id) => globalThis.clearTimeout(id),
};

export interface TrackerEmit {
  eventType: TrackedEventType;
  currentTime: number;
  fromTime?: number;
  bufferMs?: number;
  playbackRate: number;
  clientTs: number;
}

export interface TrackerOptions {
  player: PlayerLike;
  emit: (event: TrackerEmit) => void;
  clock?: Clock;
  /** Position the player was told to start at (the resume point). */
  startAt?: number;
  heartbeatMs?: number;
  pollMs?: number;
  pauseDebounceMs?: number;
  seekThresholdSec?: number;
}

export class PlaybackTracker {
  private readonly player: PlayerLike;
  private readonly emit: (event: TrackerEmit) => void;
  private readonly clock: Clock;
  private readonly heartbeatMs: number;
  private readonly pollMs: number;
  private readonly pauseDebounceMs: number;
  private readonly seekThreshold: number;

  /** Where playback was at `lastTick` (raw seconds, not rounded). */
  private expected: number;
  private lastTick: number;

  private playing = false;
  private buffering = false;
  private bufferStart = 0;
  private destroyed = false;

  private pauseTimer: number | null = null;
  private pollTimer: number | null = null;
  private heartbeatTimer: number | null = null;

  constructor(opts: TrackerOptions) {
    this.player = opts.player;
    this.emit = opts.emit;
    this.clock = opts.clock ?? realClock;
    this.heartbeatMs = opts.heartbeatMs ?? 10_000;
    this.pollMs = opts.pollMs ?? 500;
    this.pauseDebounceMs = opts.pauseDebounceMs ?? 300;
    this.seekThreshold = opts.seekThresholdSec ?? 2;

    this.expected = opts.startAt ?? 0;
    this.lastTick = this.clock.now();
  }

  /** Feed every YouTube onStateChange value in here. */
  onStateChange(state: number): void {
    if (this.destroyed) return;

    switch (state) {
      case YT_STATE.PLAYING:
        this.handlePlaying();
        break;
      case YT_STATE.PAUSED:
        this.handlePaused();
        break;
      case YT_STATE.BUFFERING:
        this.handleBuffering();
        break;
      case YT_STATE.ENDED:
        this.handleEnded();
        break;
      default:
        break; // UNSTARTED / CUED: nothing to report
    }
  }

  /** Current position (whole seconds) while actively playing, otherwise null. */
  playingPosition(): number | null {
    if (this.destroyed || !this.playing || this.buffering) return null;
    return this.position();
  }

  currentRate(): number {
    return this.rate();
  }

  /** Call BEFORE the player is destroyed: credits the last stretch if still playing. */
  destroy(): void {
    if (this.destroyed) return;

    this.clearPauseTimer();
    if (this.playing && !this.buffering) {
      try {
        this.checkSeek();
        this.send("PAUSE", this.position());
      } catch {
        /* the player may already be gone */
      }
    }

    this.stopTimers();
    this.destroyed = true;
  }

  // ------------------------------------------------------------- state handlers

  private handlePlaying(): void {
    this.clearPauseTimer(); // a pause followed by play within the debounce was a seek-bar drag

    if (this.buffering) {
      this.endBuffer();
    }

    const wasPlaying = this.playing;

    // Compare the real position with where playback was expected to be. After a stall
    // the expected position is the frozen one; after a pause it is where we paused.
    this.checkSeek();

    if (!wasPlaying) {
      this.send("PLAY", this.position());
      this.playing = true;
    }

    this.sync(this.player.getCurrentTime());
    this.startTimers();
  }

  private handlePaused(): void {
    if (this.buffering) {
      this.endBuffer(); // a stall that ends in a pause, e.g. seeking while paused
    }

    if (!this.playing) {
      this.checkSeek(); // seeked while already paused
      return;
    }

    if (this.pauseTimer !== null) return;
    this.pauseTimer = this.clock.setTimeout(() => {
      this.pauseTimer = null;
      this.confirmPause();
    }, this.pauseDebounceMs);
  }

  private confirmPause(): void {
    if (this.destroyed || !this.playing) return;

    this.checkSeek(); // a drag that ended paused: SEEK first, then PAUSE
    this.send("PAUSE", this.position());

    this.playing = false;
    this.sync(this.player.getCurrentTime());
    this.stopTimers();
  }

  private handleBuffering(): void {
    if (this.buffering) return;

    // Freeze the expected position: time spent stalled is not time spent watching,
    // and a stall must never look like a rewind.
    this.sync(this.expectedNow());
    this.buffering = true;
    this.bufferStart = this.clock.now();
  }

  private endBuffer(): void {
    const ms = Math.max(0, this.clock.now() - this.bufferStart);
    this.buffering = false;
    this.lastTick = this.clock.now(); // resume counting from the frozen position
    this.send("BUFFER", this.position(), { bufferMs: ms });
  }

  private handleEnded(): void {
    this.clearPauseTimer();
    if (this.buffering) {
      this.endBuffer();
    }

    this.checkSeek(); // dragged straight to the end: SEEK first
    const end = this.position();
    this.send("PROGRESS", end); // credits the final stretch
    this.send("ENDED", end);

    this.playing = false;
    this.sync(this.player.getCurrentTime());
    this.stopTimers();
  }

  // ------------------------------------------------------- polling and heartbeat

  private startTimers(): void {
    if (this.pollTimer === null) {
      this.pollTimer = this.clock.setInterval(() => this.poll(), this.pollMs);
    }
    if (this.heartbeatTimer === null) {
      this.heartbeatTimer = this.clock.setInterval(() => this.heartbeat(), this.heartbeatMs);
    }
  }

  private stopTimers(): void {
    if (this.pollTimer !== null) {
      this.clock.clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.heartbeatTimer !== null) {
      this.clock.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private clearPauseTimer(): void {
    if (this.pauseTimer !== null) {
      this.clock.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
  }

  private poll(): void {
    if (this.destroyed || !this.playing || this.buffering) return;

    this.checkSeek();
    // re-anchor every tick so small errors can never accumulate into a false seek
    this.sync(this.player.getCurrentTime());
  }

  private heartbeat(): void {
    if (this.destroyed || !this.playing || this.buffering) return;

    this.checkSeek(); // keep SEEK ahead of the PROGRESS that follows it
    this.send("PROGRESS", this.position());
    this.sync(this.player.getCurrentTime());
  }

  // ---------------------------------------------------------------- seek detection

  private checkSeek(): void {
    const actual = this.player.getCurrentTime();
    const expected = this.expectedNow();

    if (Math.abs(actual - expected) > this.seekThreshold) {
      this.send("SEEK", this.clampPosition(actual), { fromTime: this.clampPosition(expected) });
      this.sync(actual);
    }
  }

  /** Where playback should be right now if nothing jumped. */
  private expectedNow(): number {
    if (!this.playing || this.buffering) return this.expected;
    return this.expected + ((this.clock.now() - this.lastTick) / 1000) * this.rate();
  }

  private sync(position: number): void {
    this.expected = position;
    this.lastTick = this.clock.now();
  }

  // ---------------------------------------------------------------------- helpers

  private rate(): number {
    const r = this.player.getPlaybackRate();
    return r > 0 ? r : 1;
  }

  private position(): number {
    return this.clampPosition(this.player.getCurrentTime());
  }

  private clampPosition(seconds: number): number {
    let value = Math.max(0, Math.round(seconds));
    const duration = this.player.getDuration();
    if (duration > 0) value = Math.min(value, Math.round(duration));
    return value;
  }

  private send(
    eventType: TrackedEventType,
    currentTime: number,
    extra: { fromTime?: number; bufferMs?: number } = {}
  ): void {
    this.emit({
      eventType,
      currentTime,
      playbackRate: this.rate(),
      clientTs: this.clock.now(),
      ...extra,
    });
  }
}
