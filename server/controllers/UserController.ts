import { Request,Response } from "express";
import  Thumbnail from '../models/Thumbnail.js'


//Controller to get All User Thumbnail

export const getUsersThumbnails =async(req: Request,res:Response)=>{
    try{
        const{userId} =req.session;

         console.log("Logged in User ID:", userId);

        const thumbnails =await Thumbnail.find({userId}).sort({createdAt: -1})
         return res.status(200).json({ thumbnails });

        //res.json({thumbnails})
    }catch(error:any){
        console.log(error);
        res.status(500).json({message:error.message})

    }
}

//Controllers to get single thumbnail of a user
export const getUserThumbnailbyId =async(req: Request,res:Response)=>{
    try{
        const {userId} =req.session;
        const {id} =req.params;

        const thumbnail =await Thumbnail.findOne({userId,_id:id});
        res.json({thumbnail})
    }catch(error:any){
        console.log(error);
        res.status(500).json({message:error.message})
    }
}
