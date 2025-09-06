import { livenessController } from './liveness-controller';
import { readinessController } from './readiness-controller';

export const infraControllers = [livenessController, readinessController];
