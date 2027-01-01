/** Escape SQL LIKE metacharacters while retaining substring matching. */
export const likeContains = (value: string): string =>
  `%${value.replace(/[!%_]/g, (character) => `!${character}`)}%`;
