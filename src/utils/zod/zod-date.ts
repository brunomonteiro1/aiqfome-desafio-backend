import moment, { Moment } from 'moment';
import { z } from 'zod';

export type WHEN = 'FUTURE' | 'FUTURE_OR_PRESENT';

const WHEN_VALIDATORS: Record<WHEN, [(date: Moment) => boolean, string]> = {
    FUTURE: [
        (date: Moment) => date.isAfter(moment()),
        'Date must be greater than today.',
    ],
    FUTURE_OR_PRESENT: [
        (date: Moment) =>
            date.isAfter(moment()) || date.isSame(moment(), 'day'),
        'Date must be greater than today or equal to today.',
    ],
};

type ZodDateProps = {
    format: string;
    when?: WHEN;
};

export const zodDate = ({ format, when }: ZodDateProps) => {
    return z.string().superRefine((val, ctx) => {
        const date = moment(val, format, true);

        if (!date.isValid()) {
            ctx.addIssue({
                code: 'invalid_date',
                message: `Invalid date format. Use ${format}.`,
            });
            return;
        }

        if (when) {
            const [validator, message] = WHEN_VALIDATORS[when];
            if (!validator(date)) {
                ctx.addIssue({ code: 'invalid_date', message });
            }
        }
    });
};
