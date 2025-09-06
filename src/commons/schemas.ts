import { z } from 'zod';

export const CreateClientRequestSchema = z.object({
    name: z.string().min(1).max(100),
    email: z.string().email(),
});

export const UpdateClientRequestSchema = CreateClientRequestSchema.partial();

export const ClientSchema = CreateClientRequestSchema.and(
    z.object({ id: z.string().uuid() })
);

export const FavoriteProductSchema = z.object({
    id: z.string(),
    title: z.string(),
    image: z.string(),
    price: z.number(),
    review: z.object({ rate: z.number(), count: z.number() }).optional(),
});

export const AddFavoriteRequestSchema = z.object({
    productId: z.string().min(1),
});
