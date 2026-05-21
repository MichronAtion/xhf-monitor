import { setupWorker } from 'msw/browser';
import { alertHandlers } from './handlers/alerts';

export const mockWorker = setupWorker(...alertHandlers);