import ImageKit, { toFile } from "@imagekit/nodejs";

let client;

function getImageKitClient() {
    if (!client) {
        const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
        if (!privateKey) {
            throw new Error("IMAGEKIT_PRIVATE_KEY environment variable is not set");
        }
        client = new ImageKit({ privateKey });
    }
    return client;
}

async function uploadFile(fileBuffer, fileName, mimeType) {
    const imagekit = getImageKitClient();
    const file = await toFile(
        fileBuffer,
        fileName,
        mimeType ? { type: mimeType } : undefined
    );

    const response = await imagekit.files.upload({
        file,
        fileName,
    });

    return response;
}

export { uploadFile };
