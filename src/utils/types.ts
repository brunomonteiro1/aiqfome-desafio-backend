/**
 * Makes specified properties of a type optional while keeping others required.
 *
 * @template T - The original type
 * @template K - Keys to make optional (can be a single key or array of keys from T)
 *
 * @example
 * interface User {
 *   id: number;
 *   name: string;
 *   email: string;
 * }
 *
 * // Makes just email optional
 * type UserWithOptionalEmail = Optional<User, 'email'>;
 *
 * // Makes both name and email optional
 * type UserWithOptionalNameAndEmail = Optional<User, ['name', 'email']>;
 */

export type Optional<T, K extends keyof T | (keyof T)[]> = Pick<
    Partial<T>,
    K extends (keyof T)[] ? K[number] : K
> &
    Omit<T, K extends (keyof T)[] ? K[number] : K>;

/**
 * Makes specified properties of a type optional while keeping others required.
 *
 * @template T - The original type
 * @template K - Keys to make optional (can be a single key or array of keys from T)
 *
 * @example
 * interface User {
 *   id: number;
 *   name: string;
 *   email: string;
 * }
 *
 * // Makes just email optional
 * type UserWithOptionalEmail = Optional<User, 'email'>;
 *
 * // Makes both name and email optional
 * type UserWithOptionalNameAndEmail = Optional<User, ['name', 'email']>;
 */
export type Voidable<T> = T | undefined;
