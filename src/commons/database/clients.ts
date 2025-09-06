import { InferSelectModel } from 'drizzle-orm';
import { text, uuid, timestamp } from 'drizzle-orm/pg-core';
import { v4 as uuidv4 } from 'uuid';

import { aiqfomeSchema } from './aiqfome-schema';

export const clients = aiqfomeSchema.table('clients', {
    id: uuid('id').$defaultFn(uuidv4).primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    createdAt: timestamp('created_at', { withTimezone: true })
        .notNull()
        .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .notNull()
        .defaultNow(),
});

export type Client = InferSelectModel<typeof clients>;
