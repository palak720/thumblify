import {Request ,Response} from 'express';
import Thumbnail from '../models/Thumbnail.js';

export const generateThumbnail =async  (req: Request,res: Response)=>{
    try{
        const{userId} =req.session;
        const {title, prompt: user_prompt, style, aspect_ratio, color_Scheme,
            text_overlay} =req.body;
        
        const thumbnail =await Thumbnail.create({
            userId,
            title,
            user_prompt,
            style,
            aspect_ratio,
            color_Scheme,
            text_overlay,
            isGenerating: true
        })

        

    }catch(error){

    }
}
    
