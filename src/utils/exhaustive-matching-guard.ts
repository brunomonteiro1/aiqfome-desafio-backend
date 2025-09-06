/**
 * This is a TypeScript exhaustive matching guard utility.
 * Used in switch statements to ensure all possible cases are handled.
 *
 * Example usage in a switch statement:
 * ```ts
 * switch(value.type) {
 *   case 'A': return handleA();
 *   case 'B': return handleB();
 *   default: {
 *     // TypeScript will error if any cases are missing
 *     const _exhaustiveCheck: never = value;
 *     return exhaustiveMatchingGuard(_exhaustiveCheck);
 *   }
 * }
 * ```
 *
 * The never type and exhaustive check ensures the switch handles all possible cases
 * at compile time. If a new case is added to the type but not handled in the switch,
 * TypeScript will show a type error.
 */
export const exhaustiveMatchingGuard = (value: never): never => value;
