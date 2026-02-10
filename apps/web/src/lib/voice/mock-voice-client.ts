import type { VoiceClient, VoiceClientCallbacks, VoiceSessionConfig } from "./types";

const MOCK_RESPONSES = [
  "I hear you. That sounds like it's been weighing on you. Can you tell me more about what triggered that feeling?",
  "Thank you for sharing that. It takes courage to be open about these things. What would it look like if things were going the way you wanted?",
  "That's a really important insight. Sometimes just naming what we're feeling can be powerful. How does it feel to say that out loud?",
  "I notice you mentioned feeling stuck. What's one small step you could take this week that might help?",
  "It sounds like you're being really hard on yourself. What would you say to a friend in the same situation?",
  "Let's take a moment to acknowledge how far you've come. What are you proud of, even if it feels small?",
];

const MOCK_USER_MESSAGES = [
  "I've been feeling really overwhelmed lately with everything going on.",
  "Yeah, I think it started when my workload increased last month.",
  "I guess I'd like to feel more in control of my time.",
  "That's a good point. I probably wouldn't be as harsh with a friend.",
  "Maybe I could start by blocking off some time for myself each morning.",
  "You're right, I have made some progress. Thanks for helping me see that.",
];

const MOCK_SUMMARY =
  "In today's session, we explored feelings of overwhelm and identified work-life balance as a key area for growth. You recognized a pattern of self-criticism and brainstormed a concrete step: creating a morning routine with protected personal time. Key takeaway: progress doesn't have to be perfect to be meaningful.";

export class MockVoiceClient implements VoiceClient {
  private callbacks: VoiceClientCallbacks | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private turnIndex = 0;
  private connected = false;

  constructor(callbacks: VoiceClientCallbacks) {
    this.callbacks = callbacks;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async connect(_config: VoiceSessionConfig): Promise<void> {
    if (!this.callbacks) return;

    this.callbacks.onConnectionChange("connecting");
    await sleep(1500);
    this.connected = true;
    this.callbacks.onConnectionChange("connected");

    // Simulate conversation turns
    this.intervalId = setInterval(() => {
      if (!this.callbacks || !this.connected) return;

      const idx = this.turnIndex;
      if (idx >= MOCK_RESPONSES.length) {
        this.disconnect();
        return;
      }

      // User turn
      this.callbacks.onTranscriptUpdate({
        speaker: "user",
        text: MOCK_USER_MESSAGES[idx] ?? "...",
      });

      // AI thinking delay, then response
      setTimeout(() => {
        if (!this.callbacks || !this.connected) return;
        this.callbacks.onSpeakingChange(true);
        this.callbacks.onTranscriptUpdate({
          speaker: "ai",
          text: MOCK_RESPONSES[idx] ?? "...",
        });
        setTimeout(() => {
          this.callbacks?.onSpeakingChange(false);
        }, 2000);
      }, 1500);

      this.turnIndex++;
    }, randomBetween(8000, 12000));
  }

  async disconnect(): Promise<void> {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.connected = false;
    this.callbacks?.onSpeakingChange(false);
    this.callbacks?.onSessionEnd(MOCK_SUMMARY);
    this.callbacks?.onConnectionChange("disconnected");
  }

  mute(): void {
    // No-op for mock
  }

  unmute(): void {
    // No-op for mock
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
