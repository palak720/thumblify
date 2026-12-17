


/*import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    secure: true
});

export default cloudinary;*/

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    secure: true
});

const config = cloudinary.config();

console.log("Cloudinary config check:", {
    cloudNameLoaded: Boolean(config.cloud_name),
    apiKeyLoaded: Boolean(config.api_key),
    apiSecretLoaded: Boolean(config.api_secret)
});

export default cloudinary;
