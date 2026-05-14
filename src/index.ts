import { select, Separator } from '@inquirer/prompts';
import { resolveFromHere } from '@utils/resolve-from-here.ts';
import { ExitPromptError } from '@inquirer/core';
import { mkdir } from 'node:fs/promises';

import { disableMods } from './disable-mods.ts';
import { enableMods } from './enable-mods.ts';
import { banner } from "./banner.ts";
import process from 'node:process';

if (Deno.build.os === 'windows') {
    await new Deno
        .Command('chcp', {
            args: ['65001'],
            stdout: 'null',
            stderr: 'null'
        })
        .output();
}

const outputDir = resolveFromHere('Game/Content/Paks/Mods');
const inputDir = resolveFromHere('Mods');

await mkdir(outputDir, { recursive: true });
await mkdir(inputDir, { recursive: true });

const controller = new AbortController();
const signal = controller.signal;
const kill = () => {
    if (!signal.aborted) {
        controller.abort();
    }
}

const pause = (...a: unknown[]) => new Promise<void>(resolve => {
    if (a.length > 0) {
        console.log(...a);
    }

    const isRaw = process.stdin.isRaw;
    if (!isRaw) {
        process.stdin.setRawMode(true);
    }

    const isPaused = process.stdin.isPaused();
    if (isPaused) {
        process.stdin.resume();
    }

    process.stdin.once('data', () => {
        process.stdin.setRawMode(isRaw);
        if (isPaused) {
            process.stdin.pause();
        }

        resolve();
    });
});

process.on('SIGINT', kill);
while (!signal.aborted) {
    try {
        console.clear();
        console.log(banner);

        const callback = await select({
            message: 'Select an operation:',
            choices: [
                {
                    name: '👀 Enable Mods',
                    value: () => enableMods(inputDir, outputDir)
                },
                {
                    name: '❌ Disable Mods',
                    value: () => disableMods(inputDir, outputDir)
                },
                new Separator('    ------------'),
                {
                    name: '💀 Exit',
                    value: () => Promise.resolve<void>(kill())
                }
            ]
        }, { signal });

        callback &&
        await callback();

    } catch (err) {
        if (err instanceof ExitPromptError) {
            kill();
        } else {
            console.error(err);
        }

    } finally {
        !signal.aborted &&
        await pause('Press any key to continue...');

    }
}

process.off('SIGINT', kill);