/**
 * Maps a value to a new value if it exists, otherwise returns undefined.
 * @param value - The value to map
 * @param fn - The function to map the value
 * @returns The mapped value or undefined if the value is undefined
 */
export const mapIfExists = <T, R>(value: T | undefined, fn: (value: T) => R) =>
    value ? fn(value) : undefined;
