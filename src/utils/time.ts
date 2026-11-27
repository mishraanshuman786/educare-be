
const durationMultipliers = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
} as const;

type DurationUnit = keyof typeof durationMultipliers;

export const durationToMilliseconds = (duration: string): number => {
  const match = duration.match(/^(\d+)(s|m|h|d)$/);

  if (!match) {
    throw new Error(
      `Invalid duration format: ${duration}. Use formats like 15m, 1h, or 7d.`,
    );
  }

  const value = Number(match[1]);
  const unit = match[2];

  if (!unit || !(unit in durationMultipliers)) {
    throw new Error(`Invalid duration unit: ${unit}`);
  }

  return value * durationMultipliers[unit as DurationUnit];
};

export const getExpiryDate = (duration: string): Date => {
  return new Date(Date.now() + durationToMilliseconds(duration));
};
