import {Request ,Response} from 'express';
import Thumbnail from '../models/Thumbnail.js';

/*import { GenerateContentConfig,HarmBlockThreshold, HarmCategory } from '@google/genai';
import { HarmBlockMethod } from '@google/genai';*/
import ai from '../configs/ai.js';

import  path from 'path';
import fs from 'fs';
//import {v2 as cloudinary} from 'cloudinary';
import cloudinary from '../configs/cloudinary.js';

cloudinary.config({
    debug: true
});


const stylePrompts = {
    'Bold & Graphic': 'eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style',
    'Tech/Futuristic': 'futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere',
    'Minimalist': 'minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point',
    'Photorealistic': 'photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field',
    'Illustrated': 'illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style',
}



const colorSchemeDescriptions = {
    vibrant: 'vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette',
    sunset: 'warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow',
    forest: 'natural green tones, earthy colors, calm and organic palette, fresh atmosphere',
    neon: 'neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow',
    purple: 'purple-dominant color palette, magenta and violet tones, modern and stylish mood',
    monochrome: 'black and white color scheme, high contrast, dramatic lighting, timeless aesthetic',
    ocean: 'cool blue and teal tones, aquatic color palette, fresh and clean atmosphere',
    pastel: 'soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic',
}

export const generateThumbnail =async  (req: Request,res: Response)=>{
    try{
        const{userId} =req.session;
        const {title, description, prompt: user_prompt, style, aspect_ratio, color_scheme,
            text_overlay} =req.body;


            if (!title || !description || !style) {
    return res.status(400).json({
        message: "Title, description and style are required",
        received: req.body
    });

}
         /*console.log("BACKEND RECEIVED BODY:", req.body);

        console.log("DESCRIPTION:", description);
        console.log("STYLE:", style);*/
        
        const thumbnail =await Thumbnail.create({
            userId,
            title,
            description,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true
        })

        /*const model ='gemini-3-pro-image-preview';

        const generationConfig :GenerateContentConfig ={
            maxOutputTokens :3276,
            temperature:1,
            topP: 0.95,
            responseModalities :['IMAGE'],
            imageConfig :{
                aspectRatio :aspect_ratio  || '16:9',
                imageSize :'1K'
            },
            safetySettings :[
                
                    {category :HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                    threshold : HarmBlockThreshold.OFF},

                    {category :HarmCategory.
                        HARM_CATEGORY_DANGEROUS_CONTENT,
                    threshold :HarmBlockThreshold.OFF},

                    {category :HarmCategory.
                        HARM_CATEGORY_SEXUALLY_EXPLICIT,
                    threshold : HarmBlockThreshold.OFF},

                    {category :HarmCategory.HARM_CATEGORY_HARASSMENT,
                    threshold :HarmBlockThreshold.OFF },

            ]
        }*/

        let prompt =`create a ${stylePrompts [style as  keyof typeof stylePrompts]}
         for "${title}"`;

        if (color_scheme) {
            prompt += `Use a ${colorSchemeDescriptions[
               color_scheme as keyof typeof colorSchemeDescriptions
            ]} color scheme. `;
        }

         if(user_prompt){
            prompt +=`Additional details :${user_prompt}.`

         }
          prompt += `The thumbnail should be ${aspect_ratio},visually stunning,and
          designed to maximize click-through rate.Make it bold,professinal,and impossible
          to ignore.`



        /*Generate the image using the ai model
         const response :any= await ai.models.generateContent({
            model,
            contents:[prompt],
            config :generationConfig
         })*/


         // Generate image using Cloudflare Workers AI

         const finalBuffer: Buffer = await ai.generateImage(
           prompt,
            aspect_ratio || '16:9'
        );

         /*Check if the response is  valid
         if(!response?.candidate?.[0].content?.parts){
            throw new Error ('Unexpected response')
         }

         const parts =response.candiates[0].content.parts;

         let finalBuffer:Buffer | null =null;

         for(const part of parts){
            if(part.inlineData){
                finalBuffer =Buffer.from(part.inlineData.data,'base64')
            }
        }*/

        //const filename ='final-output-${Date.now()}.png';

        const filename = `final-output-${Date.now()}.png`;
        const filePath =path.join('images',filename);




        //Create  the  image directory if it does not exist
        fs.mkdirSync('images',{recursive:true})

        //Write the final image to the file
        fs.writeFileSync(filePath,finalBuffer!);

       /* const config = cloudinary.config();

       console.log('Cloudinary config check:', {
       cloudNameLoaded: Boolean(config.cloud_name),
      apiKeyLoaded: Boolean(config.api_key),
      apiSecretLoaded: Boolean(config.api_secret)
});

console.log('Checking Cloudinary authentication...');

try {
    const pingResult = await cloudinary.api.ping();
    console.log('Cloudinary authentication successful:', pingResult);
} catch (error: any) {
    console.error('Cloudinary authentication failed:', {
        message: error.message,
        http_code: error.http_code,
        name: error.name
    });
}



console.log('Starting Cloudinary upload');



        const uploadResult =await cloudinary.uploader.upload
        (filePath,{resource_type:'image'})

        console.log('Cloudinary upload successful:', uploadResult.secure_url);*/


const config = cloudinary.config();

const formData = new FormData();

const imageBuffer = fs.readFileSync(filePath);

formData.append(
    'file',
    new Blob([imageBuffer], { type: 'image/png' }),
    filename
);

const auth = Buffer.from(
    `${config.api_key}:${config.api_secret}`
).toString('base64');

const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloud_name}/image/upload`,
    {
        method: 'POST',
        headers: {
            Authorization: `Basic ${auth}`
        },
        body: formData
    }
);

const responseBody = await response.text();

console.log('Cloudinary raw upload response:', {
    status: response.status,
    cldError: response.headers.get('x-cld-error'),
    body: responseBody
});

if (!response.ok) {
    throw new Error(
        `Cloudinary upload failed (${response.status}): ${responseBody}`
    );
}

/*const uploadResult = JSON.parse(responseBody);

        thumbnail.image_url =uploadResult.secure_url;
        thumbnail.isGenerating =false;

        console.log("Saving thumbnail to MongoDB...");

        await thumbnail.save()

        //res.json({message: 'Thumbnail Generated'})

        //remove image file from disk
        fs.unlinkSync(filePath)

        return res.status(200).json({
    message: "Thumbnail Generated",
    thumbnail: thumbnail
});*/



const uploadResult = await new Promise<any>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
        {
            resource_type: 'image',
            folder: 'thumblify'
        },
        (error, result) => {
            if (error) {
                reject(error);
            } else if (!result) {
                reject(new Error('Cloudinary upload failed'));
            } else {
                resolve(result);
            }
        }
    );

    uploadStream.end(finalBuffer);
});

console.log("Cloudinary upload successful:", uploadResult.secure_url);

    /*}catch(error:any){
        console.log(error);
        res.status(500).json({message:error.message});
    }*/

        } catch(error:any){
    console.error('Cloudinary upload error:', {
        message: error.message,
        http_code: error.http_code,
        name: error.name,
        details: error.error,
        response: error.response?.body
    });

    res.status(500).json({message: error.message});
}

     

}

// Controllers for thumbnail delection

export const deleteThumbnail =async  (req: Request,res: Response)=>{
    try{
        const{id} =req.params;
        const {userId} =req.session;

        await Thumbnail.findByIdAndDelete({_id: id,userId})

        res.json({message:'Thumbanil deleted successfully' });
    }catch(error:any){
        console.log(error);
        res.status(500).json({message :error.message})
    }
        
}
