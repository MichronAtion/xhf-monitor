import type { IntegrationClient } from './integration-client';

export interface Integration {
  name: string;
  setup(client: IntegrationClient): void;
  teardown?(client: IntegrationClient): void;
}
