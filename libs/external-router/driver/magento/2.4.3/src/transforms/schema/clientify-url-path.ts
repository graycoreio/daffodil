export const clientifyUrlPath = <T extends string | null | undefined>(path: T, domain: string) => path ? new URL(path, domain).toString() : path;
