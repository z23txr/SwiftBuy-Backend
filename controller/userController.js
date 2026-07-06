import { User } from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { verifyEmail } from "../emailVerify/verifyEmail.js";
import { Session } from "../models/sessionModel.js";
import { sendOtpEmail } from "../emailVerify/otpEmail.js";



export const register = async(req,res)=>{
    try{
    const {firstname,lastname,email,password}=req.body;
    if(!firstname || !lastname || !email || !password){
        return res.status(400).json({
            success: false,
            message:"All fields are required"
        });
    }
    const existingUser=await User.findOne({email});
    if(existingUser){
        return res.status(400).json({
            success: false,
            message:"User already exists"
        });
    }
    const hashedPassword=await bcrypt.hash(password,10);
    const newUser=await User.create({
        firstname,
        lastname,
        email,
        password: hashedPassword
    });
    const token= jwt.sign({id:newUser._id},process.env.JWT_SECRET,{expiresIn:"1d"});
    verifyEmail(token,email);
    newUser.token=token;
    await newUser.save();
    res.status(201).json({
        success: true,
        message:"User registered successfully",
        user:newUser

    });
} catch (error) {
    console.error(error); 
    res.status(500).json({
        success: false,
        message:"Internal server error"
    })
}
}

export const verify=async(req,res)=>
{
    try{
        const authHeader=req.headers.authorization;
        let decoded;
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                success: false,
                message:"Unauthorized"
            });
        }
        const token=authHeader.split(" ")[1];
        try{
        decoded=jwt.verify(token,process.env.JWT_SECRET);
        }
        catch(error){
            if(error.name==="TokenExpiredError"){
                return res.status(401).json({
                    success: false,
                    message:"Token expired"
                });
            }
            return res.status(401).json({
                success: false,
                message:"Invalid token"
            });
        }
        const user=await User.findById(decoded.id);
        if(!user){
            return res.status(404).json({
                success: false,
                message:"User not found"
            });
        }
        user.token="";
        user.isVerified=true;
        await user.save();
        res.status(200).json({
            success: true,
            message:"Email verified successfully"
        });

    }catch(error){
        console.error(error); 
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
}

export const reverify=async(req,res)=>
{
    try{
        const {email}=req.body;
        const user=await User.findOne({email});
        if(!user){
            return res.status(404).json({
                success: false,
                message:"User not found"
            });
        }
        if(user.isVerified){
            return res.status(400).json({
                success: false,
                message:"User already verified"
            });
        }
        const token= jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"1d"});
        verifyEmail(token,email);
        user.token=token;
        await user.save();
        res.status(200).json({
            success: true,
            message:"Verification email sent successfully"
        });
    }catch(error){
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
 }

 export const login=async(req,res)=>{
    try{
        const {email,password}=req.body;
        if(!email || !password){
            return res.status(400).json({
                success: false,
                message:"All fields are required"
            });
        }
        const existinguser=await User.findOne({email});
        if(!existinguser){
            return res.status(404).json({
                success: false,
                message:"User not found"
            });
        }
        const isPasswordCorrect=await bcrypt.compare(password,existinguser.password);
        if(!isPasswordCorrect){
            return res.status(400).json({
                success: false,
                message:"Invalid credentials"
            });
        }
        if(existinguser.isVerified===false){
            return res.status(400).json({
                success: false,
                message:"Please verify your email first"
            });
        }
        const token= jwt.sign({id:existinguser._id},process.env.JWT_SECRET,{expiresIn:"1d"});
        const refreshToken= jwt.sign({id:existinguser._id},process.env.JWT_SECRET,{expiresIn:"7d"});
        existinguser.isloggedin=true;
        await existinguser.save();
        const existingSession=await Session.findOne({userId:existinguser._id});
        if(existingSession){
            await Session.deleteOne({userId:existinguser._id});
        }
        await Session.create({
            userId:existinguser._id,
            
        })
        return res.status(200).json({ 
            success: true,
            message:"User logged in successfully",
            user:existinguser,
            token,
            refreshToken
        });

        res.status(200).json({
            success: true,
            message:"User logged in successfully",
            user:existinguser
        });

    }catch(error){  
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
}

export const logout=async(req,res)=>{
    try{
        const userId=req.id;
        await Session.deleteMany({userId});
        await User.findByIdAndUpdate(userId,{isloggedin:false});
        res.status(200).json({
            success: true,
            message:"User logged out successfully"
    })
    }
    
        catch(error){
            console.error(error);
            res.status(500).json({
                success: false,
                message:"Internal server error"
            })
        }
    }

export const forgotPassword=async(req,res)=>{
    try{
        const {email}=req.body; 
        const user=await User.findOne({email});
        if(!user){
            return res.status(404).json({
                success: false,
                message:"User not found"
            });
        }
        const otp=Math.floor(100000+Math.random()*900000).toString();
        const otpExpiry=Date.now()+10*60*1000;
        user.otp=otp;
        user.otpExpiry=otpExpiry;
        await user.save();
        await sendOtpEmail(otp,email);
        res.status(200).json({
            success: true,
            message:"OTP sent to email"
        });

    }catch(error){
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
}

export const verifyotp=async(req,res)=>{
    try{

        const {otp}=req.body;
        const email=req.params.email;
        if(!otp){
            return res.status(404).json({
                success: false,
                message:"OTP is required"
            });
        }
        const user=await User.findOne({email})
            if(!user){
                return res.status(404).json({
                    success: false,
                    message:"User not found"
                });
            }
            if(!user.otp || !user.otpExpiry){
                return res.status(400).json({
                    success: false,
                    message:"OTP not generated or already verified"
                });
            }

            if(user.otpExpiry<Date.now()){
                return res.status(400).json({
                    success: false,
                    message:"OTP expired request new OTP"
                });
            }

            if(user.otp!==otp){
                return res.status(400).json({
                    success: false,
                    message:"Invalid OTP"
                });
            }

            user.otp="";
            user.otpExpiry=null;
            await user.save();
            res.status(200).json({
                success: true,
                message:"OTP verified successfully"
            });

    }
    catch(error){
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
}

export const changePassword =async (req,res)=>{

    try{
        const newPassword=req.body.newPassword;
        const confirmPassword=req.body.confirmPassword;
        const email=req.params.email;
        const user=await User.findOne({email});
        if(!user){
            return res.status(404).json({
                success: false,
                message:"User not found"
            });
        }
        if(!newPassword || !confirmPassword){
            return res.status(400).json({
                success: false,
                message:"All fields are required"
            });
        }
        if(newPassword !== confirmPassword){
            return res.status(400).json({
                success: false,
                message:"Passwords do not match"
            });
        }
        const hashedPassword=await bcrypt.hash(newPassword,10);
        user.password=hashedPassword;
        await user.save();
        res.status(200).json({
            success: true,
            message:"Password changed successfully"
        });
    }
    catch(error){
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }

}

export const allusers=async(req,res)=>{
    try{
        const users=await User.find();
        res.status(200).json({
            success: true,
            message:"Users retrieved successfully",
            data: users
        });
    }
    catch(error){
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
}

export const getUserProfile=async(req,res)=>{
    try{
        const userId=req.params.id;
        if(!userId){
            return res.status(400).json({
                success: false,
                message:"User ID is required"
            });
        }
        const user=await User.findById(userId).select("-password,-token,-otp,-otpExpiry");
        if(!user){
            return res.status(404).json({
                success: false,
                message:"User not found"
            });
        }
        res.status(200).json({
            success: true,
            message:"User profile retrieved successfully",
            data: user
        });
    }
    catch(error){
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
}

