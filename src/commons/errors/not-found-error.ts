/**
 * Error thrown when a requested resource cannot be found.
 *
 * @class NotFoundError
 * @extends Error
 * @param {string} type - The type of resource that was not found
 * @param {string} id - The ID of the resource that was not found
 * @throws {NotFoundError} When a resource of the specified type and ID does not exist
 */
export class NotFoundError extends Error {
    constructor(type: string, id: string) {
        super(`${type.toLowerCase()} not found with id ${id}`);
        this.name = 'NotFoundError';
    }
}
