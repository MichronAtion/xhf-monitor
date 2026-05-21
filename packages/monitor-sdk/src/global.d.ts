/** 微信小程序运行时 */
interface WxMonitorAPI {
  onError: (cb: (err: string) => void) => void;
  onUnhandledRejection: (cb: (res: { reason: string; promise?: Promise<unknown> }) => void) => void;
  offError?: (cb?: (err: string) => void) => void;
  offUnhandledRejection?: (cb?: (res: { reason: string }) => void) => void;
  request: (options: Record<string, unknown>) => void;
  getPerformance?: () => { getEntries: () => Array<{ name: string; duration: number }> };
}

/** UniApp 运行时 */
interface UniMonitorAPI {
  onError: (cb: (err: string) => void) => void;
  onUnhandledRejection?: (cb: (res: { reason: string }) => void) => void;
  offError?: (cb?: (err: string) => void) => void;
  request: (options: Record<string, unknown>) => void;
  getSystemInfoSync?: () => Record<string, unknown>;
}

declare const wx: WxMonitorAPI | undefined;
declare const uni: UniMonitorAPI | undefined;
declare function getCurrentPages(): Array<{ route?: string }>;
