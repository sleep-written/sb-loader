import { resolve } from 'node:path';
import process from 'node:process';

export function resolveFromHere(...p: string[]): string {
    const path = process.argv[1] ?? '.';
    if (/\.ts$/i.test(path)) {
        return resolve(path, '../..', ...p);
    } else {
        return resolve(path, '..', ...p);
    }
}