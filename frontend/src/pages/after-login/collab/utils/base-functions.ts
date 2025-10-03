export function base64ToUnit8Array(b64: string): Uint8Array {
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);

    for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i)
    }
    console.log('[YJS] initial update bytes', bytes.length);
    return bytes
}

export function unit8ArrayToBase64(uni8Arr: Uint8Array): string {
    let s = '';
    for (let i = 0; i < uni8Arr.length; i++) {
        s += String.fromCharCode(uni8Arr[i])
    }

    // console.log('[YJS] initial update base is', bytes.length);
    return btoa(s)
}