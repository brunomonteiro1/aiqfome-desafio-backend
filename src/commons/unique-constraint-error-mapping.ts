export const uniqueConstraintErrorMapping = {
    clients_email_unique: {
        message: 'Client with this email already exists',
    },
    client_favorites_client_id_product_id_unique: {
        message: 'Product already favorited by this client',
    },
} as const;
