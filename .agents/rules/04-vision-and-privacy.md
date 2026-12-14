# Rule: Computer Vision, Camera, and Privacy

- Never start `navigator.mediaDevices.getUserMedia` automatically on page load; require explicit user action and consent.
- Always request video-only (`audio: false`). Microphone must remain disabled.
- Display a clear active-camera indicator whenever a `MediaStream` track is live.
- Stop all media tracks, MediaPipe workers, and timers on route exit, suspension, page hide, or permission revocation.
- If hand tracking is lost, immediately neutralize movement/action `InputIntent` so the character never gets stuck moving.
- Process frames with a bounded latest-only queue and monotonic timestamps; drop stale frames.
- Never upload frames, never persist raw video/frames by default, and keep structured logs free of PII/video data.
- Always provide an equivalent keyboard/mouse fallback mode, especially when camera permission is denied, hardware is missing, or WebView2 restricts media access.
