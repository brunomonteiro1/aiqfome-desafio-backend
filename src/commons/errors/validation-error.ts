/**
 * Error thrown when a validation fails.
 *
 * @class ValidationError
 * @extends Error
 * @param {string} message - The message of the error
 * @throws {ValidationError} When a validation fails
 */
export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ValidationError';
    }
}
