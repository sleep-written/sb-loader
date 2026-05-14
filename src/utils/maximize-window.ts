export async function maximizeWindow(): Promise<void> {
    if (Deno.build.os === "windows") {
        await new Promise<void>(resolve => setTimeout(resolve, 150));
        const user32 = Deno.dlopen("user32.dll", {
            SendInput: { parameters: ["u32", "pointer", "i32"], result: "u32" }
        });

        // 4 INPUT structs × 40 bytes each (x64 layout)
        const inputs = new Uint8Array(4 * 40);
        const dv = new DataView(inputs.buffer);
        const KEYEVENTF_KEYUP = 0x0002;
        const KEYEVENTF_EXTENDEDKEY = 0x0001;

        const setKey = (i: number, vk: number, flags: number) => {
            const o = i * 40;
            dv.setUint32(o, 1, true);          // type = INPUT_KEYBOARD
            dv.setUint16(o + 8, vk, true);     // wVk
            dv.setUint32(o + 12, flags, true); // dwFlags
        };

        setKey(0, 0x5B, 0);                                        // LWin ↓
        setKey(1, 0x26, KEYEVENTF_EXTENDEDKEY);                   // Up ↓
        setKey(2, 0x26, KEYEVENTF_EXTENDEDKEY | KEYEVENTF_KEYUP); // Up ↑
        setKey(3, 0x5B, KEYEVENTF_KEYUP);                         // LWin ↑

        user32.symbols.SendInput(4, Deno.UnsafePointer.of(inputs), 40);
        user32.close();
    }
}