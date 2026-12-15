export interface CreativeHistoryEntry {
  name: string;
  type: string;
  composition: string;
  backgroundFingerprint: string;
  motionSequence: string[];
  sceneSignatures: string[];
  /** Required on the newer entry whenever it intentionally repeats a prior creative signature. */
  justification?: string;
}

export interface CreativeOverlap {
  previous: string;
  current: string;
  reason: string;
}

export function creativeOverlaps(entries: CreativeHistoryEntry[]): CreativeOverlap[] {
  const overlaps: CreativeOverlap[] = [];
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const previous = entries[i];
      const current = entries[j];
      if (previous.composition === current.composition) overlaps.push({ previous: previous.name, current: current.name, reason: "duplicate composition" });
      if (previous.backgroundFingerprint === current.backgroundFingerprint) overlaps.push({ previous: previous.name, current: current.name, reason: "shared background fingerprint" });
      if (JSON.stringify(previous.motionSequence) === JSON.stringify(current.motionSequence)) overlaps.push({ previous: previous.name, current: current.name, reason: "repeated motion sequence" });
      const signatures = previous.sceneSignatures.filter(signature => current.sceneSignatures.includes(signature));
      for (const signature of signatures) overlaps.push({ previous: previous.name, current: current.name, reason: `repeated scene signature: ${signature}` });
    }
  }
  return overlaps;
}

/** Only an explicit, production-specific justification on the newer entry can authorize reuse. */
export function creativeOverlapViolations(entries: CreativeHistoryEntry[]): string[] {
  return creativeOverlaps(entries)
    .filter(overlap => {
      const current = entries.find(entry => entry.name === overlap.current);
      return typeof current?.justification !== "string" || current.justification.trim().length < 20;
    })
    .map(overlap => `${overlap.reason}: ${overlap.previous} / ${overlap.current} (add a written justification of at least 20 characters to the newer history entry)`);
}

/** Kept as a source-compatible alias; these are now blocking violations, not advisory warnings. */
export const creativeOverlapWarnings = creativeOverlapViolations;
