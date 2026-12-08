import { Request,Response,NextFunction } from "express";

const protect =async(req: Request, res:Response, next:
    NextFunction)=>{

        console.log("🔥 AUTH MIDDLEWARE HIT 🔥");
    console.log("Session Data:", req.session);

        const {isLoggedIn, userId} = req.session;

        if(!isLoggedIn || !userId){
            return res.status(401).json({ message:'You are not logged in'})
        }
        console.log("✅ User authenticated:", userId);

        next()
    }

    export default protect;