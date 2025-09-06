import { createClientController } from './create-client-controller';
import { deleteClientController } from './delete-client-controller';
import { getClientByIdController } from './get-client-by-id-controller';
import { listClientsController } from './list-clients-controller';
import { updateClientController } from './update-client-controller';

export const clientControllers = [
    createClientController,
    listClientsController,
    getClientByIdController,
    updateClientController,
    deleteClientController,
];

