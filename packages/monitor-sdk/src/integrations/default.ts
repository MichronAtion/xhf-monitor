import type { MonitorSDKConfig } from '../types';
import { createBlankScreenIntegration } from './blank-screen';
import { createBreadcrumbIntegration } from './breadcrumb';
import { createGlobalErrorIntegration } from './global-error';
import { createPerformanceIntegration } from './performance';
import { createReplayIntegration } from './replay';
import { createRequestIntegration } from './request';
import type { Integration } from '../core/integration';

export function getDefaultIntegrations(config: MonitorSDKConfig): Integration[] {
  const integrations: Integration[] = [
    createGlobalErrorIntegration(),
    createRequestIntegration(config.request),
    createPerformanceIntegration(config.performance),
    createBreadcrumbIntegration(config.breadcrumb),
    createBlankScreenIntegration(config.blankScreen),
  ];

  if (config.replay?.enabled) {
    integrations.push(createReplayIntegration(config.replay));
  }

  return integrations;
}
