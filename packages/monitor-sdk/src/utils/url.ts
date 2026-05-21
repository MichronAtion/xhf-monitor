export function shouldDenyUrl(url: string, denyUrls: (string | RegExp)[] = []): boolean {
  return denyUrls.some((pattern) =>
    typeof pattern === 'string' ? url.includes(pattern) : pattern.test(url),
  );
}
