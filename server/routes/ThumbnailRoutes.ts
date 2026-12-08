import express from 'express';
import  {deleteThumbnail,generateThumbnail} from '../controllers/ThumbnailController.js';
import protect from '../middlewares/auth.js';

const ThumbnailRouter =express.Router();


ThumbnailRouter.post(
    '/generate',
    (req, res, next) => {
        console.log("🔥 GENERATE ROUTE HIT 🔥");
        next();
    },
    protect,
    generateThumbnail
);

ThumbnailRouter.delete('/delete/:id', protect, deleteThumbnail);

//ThumbnailRouter.post('/generate',protect, generateThumbnail)
ThumbnailRouter.delete('/delete/:id' , protect,deleteThumbnail)

export default ThumbnailRouter;

