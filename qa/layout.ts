export interface LayoutElement {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  startFrame: number;
  endFrame: number;
}

export interface LayoutDocument {
  width: number;
  height: number;
  fps: number;
  maxCharsPerSecond?: number;
  elements: LayoutElement[];
}

export function checkLayout(document: LayoutDocument): string[] {
  const issues: string[] = [];
  const {width, height, fps} = document;
  const maxCharsPerSecond = document.maxCharsPerSecond ?? 18;
  if (![width, height, fps, maxCharsPerSecond].every(Number.isFinite) || width <= 0 || height <= 0 || fps <= 0 || maxCharsPerSecond <= 0) {
    return ["Invalid canvas or reading-speed settings."];
  }

  for (const element of document.elements) {
    if (!element.id || !element.text.trim()) issues.push(`${element.id || "unnamed"}: missing id or text.`);
    if (![element.x, element.y, element.width, element.height, element.startFrame, element.endFrame].every(Number.isFinite)) {
      issues.push(`${element.id}: non-numeric geometry or timing.`);
      continue;
    }
    if (element.width <= 0 || element.height <= 0 || element.startFrame < 0 || element.endFrame <= element.startFrame) {
      issues.push(`${element.id}: invalid bounds or frame range.`);
      continue;
    }
    if (element.x < 0 || element.y < 0 || element.x + element.width > width || element.y + element.height > height) {
      issues.push(`${element.id}: text block exits the ${width}x${height} frame.`);
    }
    const visibleSeconds = (element.endFrame - element.startFrame) / fps;
    const charsPerSecond = [...element.text.trim()].length / visibleSeconds;
    if (charsPerSecond > maxCharsPerSecond) {
      issues.push(`${element.id}: reading speed ${charsPerSecond.toFixed(1)} chars/s exceeds ${maxCharsPerSecond}.`);
    }
  }

  for (let i = 0; i < document.elements.length; i++) {
    const a = document.elements[i];
    for (let j = i + 1; j < document.elements.length; j++) {
      const b = document.elements[j];
      const simultaneous = a.startFrame < b.endFrame && b.startFrame < a.endFrame;
      const overlaps = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
      if (simultaneous && overlaps) issues.push(`${a.id} overlaps ${b.id} while both are visible.`);
    }
  }
  return issues;
}
