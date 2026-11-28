import express from 'express';
import{ getUserThumbnailbyId, getUsersThumbnails} from '../controllers/UserController.js'


const UserRouter =express.Router();

UserRouter.get('/thumbnails', getUsersThumbnails)
UserRouter.get('/thumbnail/:id', getUserThumbnailbyId)



export default UserRouter