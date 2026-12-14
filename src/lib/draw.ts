import { randomInt } from "node:crypto";

/**
 * Builds a Secret Santa assignment: every participant gives to exactly one other
 * participant and receives from exactly one. Pairs in `exclusions` never give to
 * each other (in either direction). Returns giverId -> receiverId, or null if no
 * valid assignment was found.
 */
export function drawAssignments(
  ids: string[],
  exclusions: Array<[string, string]>,
  attempts = 2000,
): Map<string, string> | null {
  if (ids.length < 3) return null;
  const banned = new Set<string>();
  for (const [a, b] of exclusions) {
    banned.add(`${a}|${b}`);
    banned.add(`${b}|${a}`);
  }

  for (let i = 0; i < attempts; i++) {
    const order = shuffle(ids);
    // A single cycle guarantees nobody gets themselves and nobody can predict
    // a closed pair.
    let ok = true;
    const result = new Map<string, string>();
    for (let j = 0; j < order.length; j++) {
      const giver = order[j];
      const receiver = order[(j + 1) % order.length];
      if (banned.has(`${giver}|${receiver}`)) {
        ok = false;
        break;
      }
      result.set(giver, receiver);
    }
    if (ok) return result;
  }
  return null;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
