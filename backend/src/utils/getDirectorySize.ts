import fs from 'fs';
import path from 'path';

export async function getDirectorySize(dir: string): Promise<any> {
    let total = 0;
    const files = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const file of files) {
        const fullPath = path.join(dir, file.name);
        if (file.isDirectory()) {
            total += await getDirectorySize(fullPath);
        } else if (file.isFile()) {
            const { size } = await fs.promises.stat(fullPath)
            total += size;
        }
    }
    const totalInMb = total / 1024 * 1024;
    console.log("Your directory size is: ", total, "Bytes");
    console.log("Your directory size is: ", totalInMb, "MB");
    return total;
}