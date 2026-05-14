import { mkdir, readdir, rm, symlink } from 'node:fs/promises';
import { resolve, parse } from 'node:path';
import { select } from '@inquirer/prompts';

export async function manageMods(
    inputDir: string,
    outputDir: string
): Promise<void> {
    const [
        inputMods,
        outputMods,
    ] = await Promise.all([
        readdir(inputDir,  { recursive: false, withFileTypes: true }).catch(() => []),
        readdir(outputDir, { recursive: false, withFileTypes: true }).catch(() => [])
    ]);

    const choices = inputMods
        .map(x => {
            const installed = outputMods.some(o => o.name === x.name);
            const output = resolve(outputDir, x.name);
            const input = resolve(inputDir, x.name);

            return {
                name: [
                    installed ? `✔️` : `❌`,
                    parse(x.name).name
                ].join(' '),
                value: async () => {
                    if (!installed) {
                        await mkdir(outputDir, { recursive: true });
                        await symlink(input, output, 'junction');
                        console.log('  Mod installed sucessfully!');
                    } else {
                        await rm(output, { force: true });
                        console.log('  Mod removed sucessfully!');
                    }
                }
            }
        });

    const callback = await select({
        message: 'Available Mods:',
        choices
    });

    await callback();
    console.log();
}