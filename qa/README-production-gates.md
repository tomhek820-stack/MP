# Production QA gates

The renderer must run the three independent gates after muxing the final MP4. `production_motion_qa.py` writes technical, visual and audio JSON reports plus `qa-summary.txt`; any FAIL or required NOT_RUN state returns a non-zero exit. The visual gate creates numbered review sheets. The Playwright Chromium smoke audit verifies the locally prepared Cairo font, Arabic RTL shaping and safe-area geometry in a real browser. It is a browser fixture, not a substitute for instrumenting every production composition; human review of the final sheets remains mandatory.

Audio mixing uses FFmpeg `sidechaincompress`: narration is the control signal, music is ducked with the thresholds in `audio-quality.json`, then mixed back under the voice. Threshold changes require an editorial reason and review.
