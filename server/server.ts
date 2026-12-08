import "dotenv/config";
import express, { Request, Response } from 'express';
import cors from "cors";
import connectDB from "./configs/db.js";
import session  from 'express-session'
import MongoStore from "connect-mongo";
import AuthRouter from "./routes/AuthRoutes.js";
import Thumbnail from "./models/Thumbnail.js";
import ThumbnailRouter from "./routes/ThumbnailRoutes.js";
import UserRouter from "./routes/UserRoutes.js";


declare module 'express-session'{
    interface SessionData{
        isLoggedIn:boolean;
        userId:string
    }
}

await connectDB()

const app = express();

// Middleware
app.use(cors({
    origin:['http://localhost:5173'],
    credentials:true
}))  

app.use(session({
    secret:process.env.SESSION_SECRET as string,
    resave:false,
    saveUninitialized:false,
    cookie:
    {maxAge:1000*60*60*24*15,
         httpOnly: true,
        secure: false,
        sameSite: 'lax'
    },//15 days
    store:MongoStore.create({
        mongoUrl:process.env.MONGODB_URI as string,
        collectionName:'sessions'
    })
}))


app.use(express.json());




app.get('/', (req: Request, res: Response) => {
    res.send('Server is Live!');
});

app.post('/test-api', (req, res) => {
    console.log('TEST API HIT');
    res.json({ message: 'Test API Working!' });
});



app.use('/api/auth', AuthRouter)

//console.log('Thumbnail route registered');
app.use('/api/thumbnail', ThumbnailRouter)
app.use('/api/user',UserRouter)

const port = process.env.PORT || 4000;

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
    //console.log("🔥 UPDATED SERVER CODE IS RUNNING 🔥");

});