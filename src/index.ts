import { maximizeWindow } from "@utils/maximize-window.ts";
import { ModManager } from "@utils/mod-manager.ts";
import { styleText } from 'node:util';
import { Menu } from '@utils/menu.ts';

await maximizeWindow();
const controller = new AbortController();
while (!controller.signal.aborted) {
    const manager = new ModManager();
    const mods = await manager.getMods();
    const menu = new Menu('Available Mods (⏽ = on; ⭘ = off):', {
        pageSize: mods.length + 6
    });
    
    mods.forEach(x => {
        const icon = x.installed
        ?   `⏽`
        :   `⭘`;

        menu.addChoice(`${icon} - ${x.name}`, async c => {
            c.kill();
            if (x.installed) {
                await manager.uninstall(x);
            } else {
                await manager.install(x);
            }
        });
    });

    if (mods.length === 0) {
        menu.addSeparator(styleText('gray', '...no mods availables'));
    }
    
    menu.addSeparator();
    menu.addChoice('Exit', c => {
        c.kill();
        controller.abort();
    });

    await menu.execute();
}