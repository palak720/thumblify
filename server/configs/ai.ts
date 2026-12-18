/*import { GoogleGenAI } from "@google/genai";

const ai =new GoogleGenAI({
    apikey :process.env.GEMINI_API_KEY as string
})

export default ai;*/


const MODEL = '@cf/black-forest-labs/flux-2-klein-4b';

const ai = {
    generateImage: async (prompt: string, aspectRatio: string = '16:9'): Promise<Buffer> => {
        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;

        console.log('Cloudflare env check:', {
    accountIdLoaded: Boolean(accountId),
    apiTokenLoaded: Boolean(apiToken)
});

        if (!accountId || !apiToken) {
            throw new Error('Cloudflare credentials are missing');
        }

        let width = 1024;
        let height = 576;

        if (aspectRatio === '1:1') {
            width = 1024;
            height = 1024;
        } else if (aspectRatio === '9:16') {
            width = 576;
            height = 1024;
        }

        const formData = new FormData();
        formData.append('prompt', prompt);
        formData.append('width', String(width));
        formData.append('height', String(height));

        const response = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODEL}`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiToken}`
                },
                body: formData
            }
        );

       const responseText = await response.text();

console.log("Cloudflare AI HTTP Status:", response.status);

let data: any;

try {
    data = JSON.parse(responseText);
} catch {
    throw new Error(`Cloudflare returned invalid response. Status: ${response.status}`);
}

if (!response.ok || !data.success || !data.result?.image) {
    console.error("Cloudflare AI Error:", data.errors);
    throw new Error(
        data.errors?.[0]?.message ||
        `Cloudflare AI request failed. Status: ${response.status}`
    );
}

console.log("Cloudflare AI image generated successfully");

return Buffer.from(data.result.image, 'base64');

    }
};
export default ai;