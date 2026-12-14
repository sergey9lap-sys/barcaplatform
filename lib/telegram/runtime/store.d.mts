export class AppError extends Error { status: number; constructor(message: string, status?: number) }
export function isAppError(error: unknown): error is AppError;
export function verifyTelegram(raw: string, token?: string, now?: number): {id: string; name: string};
export function openStore(file?: string, seedDir?: string): any;
