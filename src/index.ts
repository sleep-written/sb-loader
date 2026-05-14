import { ModManager } from "@utils/mod-manager.ts";
import { Menu } from '@utils/menu.ts';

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
    
    menu.addSeparator();
    menu.addChoice('Exit', c => {
        c.kill();
        controller.abort();
    });

    await menu.execute();
}