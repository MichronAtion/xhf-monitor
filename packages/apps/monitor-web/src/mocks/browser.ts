import { setupWorker } from 'msw/browser';
import { alertHandlers } from './handlers/alerts';
import { eventHandlers } from './handlers/events';

export const mockWorker = setupWorker(...alertHandlers, ...eventHandlers);