import { mkdir, readdir, rm, symlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';

export enum ModType {
    FILE,
    FOLDER
}

export interface Mod {
    installed: boolean;
    type: ModType;
    name: string;
}

export class ModManager {
    #outputDir: string;
    get outputDir(): string {
        return this.#outputDir;
    }

    #inputDir: string;
    get inputDir(): string {
        return this.#inputDir;
    }

    constructor() {
        const path = process.argv[1] ?? '.';
        const cwd = /\.ts$/i.test(path)
        ?   resolve(path, '../..')
        :   resolve(path, '..');

        this.#outputDir = resolve(cwd, 'Game/Content/Paks/Mods');
        this.#inputDir = resolve(cwd, 'Mods');
    }

    async getMods(): Promise<Mod[]> {
        await mkdir(this.#inputDir, { recursive: true });
        const [ output, input ] = await Promise.all([
            readdir(this.#outputDir, { withFileTypes: true, recursive: false }).catch(() => []),
            readdir(this.#inputDir, { withFileTypes: true, recursive: false }).catch(() => []),
        ]);

        return input.map(x => ({
            installed: output.some(o =>
                o.isSymbolicLink() &&
                o.name === x.name
            ),
            name: x.name,
            type: x.isFile()
            ?   ModType.FILE
            :   ModType.FOLDER
        }));
    }

    async install(target: Mod | string): Promise<void> {
        const name = typeof target !== 'string'
        ?   target.name
        :   target;

        await mkdir(this.#outputDir, { recursive: true });
        return symlink(
            resolve(this.#inputDir, name),
            resolve(this.#outputDir, name),
            'junction'
        );
    }

    uninstall(target: Mod | string): Promise<void> {
        const name = typeof target !== 'string'
        ?   target.name
        :   target;

        return rm(resolve(this.#outputDir, name), { force: true });
    }
}