import moment from 'moment';

import { toEqual } from '../../support/vitest/matchers/matchers';

import { zodDate } from '@/utils/zod/zod-date';

describe('zod-date', () => {
    describe('date format', () => {
        const schema = zodDate({ format: 'YYYY-MM-DD' });
        const isoSchema = zodDate({ format: 'YYYY-MM-DDTHH:mm:ss.SSSZ' });

        it('allows valid date in YYYY-MM-DD format', () => {
            expect('2025-01-01').toMatchSchema(schema, {
                result: toEqual('2025-01-01'),
            });
        });

        it('does not allow invalid date format', () => {
            expect('2025-01-011').not.toMatchSchema(schema);
        });

        it('allows valid ISO date', () => {
            expect('2025-01-01T00:00:00.000Z').toMatchSchema(isoSchema, {
                result: toEqual('2025-01-01T00:00:00.000Z'),
            });
        });

        it('does not allow incomplete ISO format', () => {
            expect('2025-01-01T00:00:00Z').not.toMatchSchema(isoSchema);
        });

        it('does not allow wrong format for ISO schema', () => {
            expect('2025-01-01').not.toMatchSchema(isoSchema);
        });
    });

    describe('when', () => {
        const futureSchema = zodDate({ format: 'YYYY-MM-DD', when: 'FUTURE' });
        const futurePresentSchema = zodDate({
            format: 'YYYY-MM-DD',
            when: 'FUTURE_OR_PRESENT',
        });

        it('allows future date with FUTURE constraint', () => {
            const futureDate = moment().add(1, 'day').format('YYYY-MM-DD');
            expect(futureDate).toMatchSchema(futureSchema, {
                result: toEqual(futureDate),
            });
        });

        it('does not allow past date with FUTURE constraint', () => {
            const pastDate = moment().subtract(1, 'day').format('YYYY-MM-DD');
            expect(pastDate).not.toMatchSchema(futureSchema);
        });

        it('does not allow present date with FUTURE constraint', () => {
            const presentDate = moment().format('YYYY-MM-DD');
            expect(presentDate).not.toMatchSchema(futureSchema);
        });

        it('allows present date with FUTURE_OR_PRESENT constraint', () => {
            const presentDate = moment().format('YYYY-MM-DD');
            expect(presentDate).toMatchSchema(futurePresentSchema, {
                result: toEqual(presentDate),
            });
        });

        it('allows future date with FUTURE_OR_PRESENT constraint', () => {
            const futureDate = moment().add(1, 'day').format('YYYY-MM-DD');
            expect(futureDate).toMatchSchema(futurePresentSchema, {
                result: toEqual(futureDate),
            });
        });

        it('does not allow past date with FUTURE_OR_PRESENT constraint', () => {
            const pastDate = moment().subtract(1, 'day').format('YYYY-MM-DD');
            expect(pastDate).not.toMatchSchema(futurePresentSchema);
        });
    });
});
