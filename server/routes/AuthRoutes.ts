import express from 'express';
import { loginUser, registerUser,logoutUser, verifyUser } from '../controllers/AuthControllers.js';
import protect from '../middlewares/auth.js';

const AuthRouter =express.Router();

//console.log("AuthRoutes loaded");

AuthRouter.post('/register',registerUser)
AuthRouter.post('/login', loginUser)
AuthRouter.get('/verify', protect,verifyUser)
AuthRouter.post('/logout', protect,logoutUser)

 export  default AuthRouter