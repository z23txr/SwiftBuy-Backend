import express from 'express';
import { register ,verify,reverify,login,logout,forgotPassword,verifyotp,changePassword,allusers,getUserProfile} from '../controller/userController.js';
import { isAuthenticated ,isAdmin} from '../middleware/authenticated.js';
const router = express.Router();

router.post('/register', register);
router.post('/verify', verify);
router.post('/reverify', reverify);
router.post('/login', login);
router.post('/logout', isAuthenticated, logout);
router.post('/forgot-password',forgotPassword);
router.post('/verifyotp/:email',verifyotp);
router.post('/change-password/:email',changePassword);
router.get('/all-users', isAuthenticated, isAdmin, allusers);
router.get('/profile/:id', isAuthenticated, getUserProfile);

export default router;