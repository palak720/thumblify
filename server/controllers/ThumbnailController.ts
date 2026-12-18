
import { Request, Response } from 'express';
import Thumbnail from '../models/Thumbnail.js';
import ai from '../configs/ai.js';
import cloudinary from '../configs/cloudinary.js';

const stylePrompts = {
    'Bold & Graphic':
        'eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style',

    'Tech/Futuristic':
        'futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere',

    'Minimalist':
        'minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point',

    'Photorealistic':
        'photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field',

    'Illustrated':
        'illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style',
};

const colorSchemeDescriptions = {
    vibrant:
        'vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette',

    sunset:
        'warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow',

    forest:
        'natural green tones, earthy colors, calm and organic palette, fresh atmosphere',

    neon:
        'neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow',

    purple:
        'purple-dominant color palette, magenta and violet tones, modern and stylish mood',

    monochrome:
        'black and white color scheme, high contrast, dramatic lighting, timeless aesthetic',

    ocean:
        'cool blue and teal tones, aquatic color palette, fresh and clean atmosphere',

    pastel:
        'soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic',
};

export const generateThumbnail = async (
    req: Request,
    res: Response
) => {
    try {
        const { userId } = req.session;

        const {
            title,
            description,
            prompt: user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay
        } = req.body;

        // Validate required fields
        if (!title || !description || !style) {
            return res.status(400).json({
                message: 'Title, description and style are required'
            });
        }

        // Create thumbnail record
        const thumbnail = await Thumbnail.create({
            userId,
            title,
            description,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true
        });

        // Prepare AI prompt
        let prompt = `Create a ${
            stylePrompts[style as keyof typeof stylePrompts]
        } for "${title}". Description: ${description}.`;

        if (color_scheme) {
            prompt += ` Use a ${
                colorSchemeDescriptions[
                    color_scheme as keyof typeof colorSchemeDescriptions
                ]
            } color scheme.`;
        }

        if (user_prompt) {
            prompt += ` Additional details: ${user_prompt}.`;
        }

        if (text_overlay) {
            prompt += ` Include this text on the thumbnail: ${text_overlay}.`;
        }

        prompt += ` The thumbnail should have ${aspect_ratio || '16:9'} aspect ratio, be visually stunning, professional and designed to maximize click-through rate.`;

        // Generate image using Cloudflare AI

        console.log("Starting Cloudflare AI generation");
        const finalBuffer: Buffer = await ai.generateImage(
            prompt,
            aspect_ratio || '16:9'
        );

       /* if (!finalBuffer || !finalBuffer.length) {
            throw new Error('AI image generation returned an empty image');
        }*/

        console.log('AI image generated successfully');
        console.log("Starting Cloudinary upload...");

        // Upload image directly to Cloudinary
        const uploadResult = await new Promise<any>((resolve, reject) => {

            console.log("Cloudinary upload successful");
            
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

        console.log(
            'Cloudinary upload successful:',
            uploadResult.secure_url
        );

        // Save image URL in MongoDB
        thumbnail.image_url = uploadResult.secure_url;
        thumbnail.isGenerating = false;

        await thumbnail.save();

        console.log('Thumbnail saved successfully');

        // Send successful response
        return res.status(200).json({
            message: 'Thumbnail Generated',
            thumbnail
        });

    } catch (error: any) {
        console.error('Thumbnail generation error:', {
            message: error.message,
            http_code: error.http_code,
            name: error.name,
            details: error.error
        });

        return res.status(500).json({
            message: error.message || 'Failed to generate thumbnail'
        });
    }
};


// Delete thumbnail
export const deleteThumbnail = async (
    req: Request,
    res: Response
) => {
    try {
        const { id } = req.params;
        const { userId } = req.session;

        await Thumbnail.findOneAndDelete({
            _id: id,
            userId
        });

        return res.json({
            message: 'Thumbnail deleted successfully'
        });

    } catch (error: any) {
        console.error('Thumbnail deletion error:', error);

        return res.status(500).json({
            message: error.message
        });
    }
};
