import { mapIfExists } from '@/utils/map-if-exists';

describe('mapIfExists', () => {
    it('should map an existing value using the provided function', () => {
        const input = 5;
        const result = mapIfExists(input, (x) => x * 2);
        expect(result).toBe(10);
    });

    it('should return undefined when input is undefined', () => {
        const input = undefined;
        const result = mapIfExists(input, (x: number) => x * 2);
        expect(result).toBeUndefined();
    });

    it('should work with different types', () => {
        const input = 'hello';
        const result = mapIfExists(input, (str) => str.length);
        expect(result).toBe(5);
    });

    it('should handle object transformations', () => {
        const input = { name: 'John' };
        const result = mapIfExists(input, (obj) => obj.name.toUpperCase());
        expect(result).toBe('JOHN');
    });

    it('should handle array transformations', () => {
        const input = [1, 2, 3];
        const result = mapIfExists(input, (arr) => arr.length);
        expect(result).toBe(3);
    });
});
