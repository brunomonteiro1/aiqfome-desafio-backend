import { InferSelectModel } from 'drizzle-orm';
import { text, uuid, timestamp, unique } from 'drizzle-orm/pg-core';

import { aiqfomeSchema } from './aiqfome-schema';
import { clients } from './clients';

export const clientFavorites = aiqfomeSchema.table(
    'client_favorites',
    {
        clientId: uuid('client_id')
            .notNull()
            .references(() => clients.id),
        productId: text('product_id').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true })
            .notNull()
            .defaultNow(),
    },
    (table) => ({
        uniqueClientProduct: unique(
            'client_favorites_client_id_product_id_unique'
        ).on(table.clientId, table.productId),
    })
);

export type ClientFavorite = InferSelectModel<typeof clientFavorites>;
