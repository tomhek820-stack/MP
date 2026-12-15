# Procedural sound effects

All five sound effects in this production are synthesized locally by
`generate_sfx.py` using NumPy waveforms and written as 48 kHz, 16-bit PCM WAV:

- `sfx-click.wav`: short mechanical transient.
- `sfx-swipe.wav`: filtered-noise sweep.
- `sfx-appear.wav`: layered tonal reveal.
- `sfx-typing.wav`: irregular synthesized key taps.
- `sfx-final-hit.wav`: low-frequency cinematic impact.

`sfx-mix.wav` is assembled from the frame positions and gain values in
`motion-timing.json`; no third-party sound recording is used. The mix is
peak-limited conservatively and is ducked when `public/voiceover.mp3` exists.

The source script and timing manifest are included with the rendered artifact.
