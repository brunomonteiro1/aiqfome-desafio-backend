import { GenericContainer, StartedTestContainer } from 'testcontainers';

export const containers: StartedTestContainer[] = [];

export async function setup() {
    const postgres = await new GenericContainer('postgres:16')
        .withEnvironment({
            POSTGRES_USER: 'postgres',
            POSTGRES_PASSWORD: 'postgres',
            POSTGRES_DB: 'poostgres',
        })
        .withExposedPorts({ container: 5432, host: 5433 })
        .start();

    containers.push(postgres);
}

export async function teardown() {
    containers.forEach((container) => container.stop());
}
