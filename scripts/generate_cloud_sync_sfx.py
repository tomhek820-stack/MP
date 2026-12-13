import math, struct, wave
from pathlib import Path

RATE = 48000
DURATION = 15.0
samples = [0.0] * int(RATE * DURATION)

def add_tone(start, length, freq, gain, sweep=0.0):
    a = max(0, int(start * RATE))
    n = min(len(samples) - a, int(length * RATE))
    for i in range(max(0, n)):
        t = i / RATE
        env = min(1.0, t / 0.012) * min(1.0, max(0.0, (length - t) / 0.045))
        phase = 2 * math.pi * (freq * t + 0.5 * sweep * t * t)
        samples[a + i] += gain * env * math.sin(phase)

def add_noise_sweep(start, length, gain, rising=True):
    a = max(0, int(start * RATE))
    n = min(len(samples) - a, int(length * RATE))
    for i in range(max(0, n)):
        t = i / RATE
        u = t / max(length, 1e-4)
        env = math.sin(math.pi * u) ** 1.4
        base = 180 + (1250 if rising else -90) * u
        noise = math.sin(2 * math.pi * (base + 420 * u) * t)
        noise += 0.38 * math.sin(2 * math.pi * (base * 1.8) * t)
        samples[a + i] += gain * env * noise

def add_impact(start, length=0.22, gain=0.18, freq=92):
    a = max(0, int(start * RATE))
    n = min(len(samples) - a, int(length * RATE))
    for i in range(max(0, n)):
        t = i / RATE
        env = math.exp(-t * 19) * min(1.0, t / 0.003)
        body = math.sin(2 * math.pi * (freq - 22 * t / length) * t)
        click = 0.22 * math.sin(2 * math.pi * 1450 * t) * math.exp(-t * 55)
        samples[a + i] += gain * env * (body + click)

def add_double_click(start, freq=1120, gain=0.10):
    add_tone(start, 0.055, freq, gain, sweep=-600)
    add_tone(start + 0.095, 0.07, freq * 1.22, gain * 0.72, sweep=-450)

# Hook: two distinct concepts are introduced with different sonic signatures.
add_tone(0.22, 0.34, 620, 0.10, sweep=360)
add_double_click(0.82, 1180, 0.10)
add_tone(1.72, 0.48, 470, 0.11, sweep=520)
add_tone(2.35, 0.32, 790, 0.08, sweep=-260)

# Sync: three staggered delivery ticks follow the visible data packets.
add_double_click(3.18, 1040, 0.10)
add_noise_sweep(3.52, 0.34, 0.11, rising=True)
add_tone(4.08, 0.16, 920, 0.09, sweep=-300)
add_tone(4.68, 0.16, 1080, 0.09, sweep=-360)
add_tone(5.25, 0.22, 1260, 0.08, sweep=-420)
add_noise_sweep(5.58, 0.30, 0.09, rising=False)

# Delete: tactile action, low warning impact, then a descending cascade.
add_double_click(6.12, 880, 0.11)
add_impact(6.42, 0.32, 0.19, 105)
add_tone(6.78, 0.34, 560, 0.12, sweep=-620)
add_tone(7.22, 0.34, 430, 0.12, sweep=-520)
add_tone(7.68, 0.38, 320, 0.13, sweep=-420)
add_noise_sweep(8.24, 0.32, 0.10, rising=False)

# Backup: vault latch, archived-version chime, and a rising restore transfer.
add_impact(9.16, 0.28, 0.15, 135)
add_tone(9.52, 0.48, 690, 0.10, sweep=620)
add_tone(10.02, 0.58, 930, 0.09, sweep=420)
add_noise_sweep(10.68, 0.54, 0.10, rising=True)
add_tone(11.42, 0.30, 1180, 0.10, sweep=260)

# Closing: resolve both ideas into a clear, calm sonic signature.
add_double_click(12.16, 920, 0.08)
add_tone(12.58, 0.52, 660, 0.09, sweep=330)
add_tone(13.28, 0.70, 880, 0.08, sweep=180)
add_noise_sweep(14.20, 0.38, 0.07, rising=False)

peak = max(abs(x) for x in samples) or 1.0
scale = 0.68 / peak
out = Path("out/cloud-sync-sfx.wav")
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(RATE)
    frames = bytearray()
    for x in samples:
        q = max(-32767, min(32767, int(x * scale * 32767)))
        frames.extend(struct.pack("<hh", q, q))
    w.writeframes(frames)
print(f"Generated {out} ({DURATION:.1f}s, {RATE}Hz stereo, original synthesized cues)")
