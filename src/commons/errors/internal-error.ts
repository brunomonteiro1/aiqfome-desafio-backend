export class InternalError extends Error {
    constructor(
        message: string,
        public cause: Error
    ) {
        super(message);
        this.name = 'InternalError';
    }
}
