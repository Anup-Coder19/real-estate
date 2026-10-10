import * as authService from '../services/auth.services.js';
import { validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config.js';


//Register
export const register = async (req, res)=>{
    const errors = validationResult(req); //returns array of error
    if(!errors.isEmpty())
    {
        return res.status(400).json({succcess: false, message: errors.array()});
    }
    try {
        const user = await authService.registerUser(req.body);

        const authToken = jwt.sign({id: user._id}, envConfig.JWT_SECRET, {expiresIn: '7D'});

        res.cookie('authToken', authToken, {
            httpOnly: true,
            secure: false,
            sameSite: strict,
            maxAge: 7*24*60*60*1000
        });

        res.status(201).json({succcess: true, message: 'User registered successfully'});

    } catch (error) {
        res.status(500).json({succcess: false, message: error.message});
    }
}

// Controller for Login
export const login = async (req, res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty())
    {
        return res.status(400).json({succcess: false, message: errors.array()});
    }
    try {
        const user = await authService.loginUser(req.body);

        const authToken = jwt.sign({id:user._id}, envConfig.JWT_SECRET, {expiresIn: '7D'});

        res.cookie('authToken', authToken, {
            httpOnly: true,
            secure: false,
            sameSite: strict,
            maxAge: 7*24*60*60*1000
        });

        res.status(200).json({succcess: true, message: 'User loggedin successfully'});
    } catch (error) {
        const status = error.message === 'User not found' ? 404 : 400;
        res.status(status).json({ success: false, message: error.message });
    }
}

//Controller for Logout
export const logout = (req, res)=>{
    try {
        res.clearCookie('authToken', {
            httpOnly: true,
            secure: false,
            sameSite: strict
        })
    } catch (error) {
        return res.json({success: false, message: error.message});
    }

    res.json({success: true, message:'Logged out Successfully'});
}

//Controller to send Verification OTP to user's email
export const sendVerifyOtp = async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty())
    {
        return res.status(400).json({succcess: false, message: errors.array()});
    }
  try {
    await authService.VerifyOtp(req.user.id);
    res.json({ success: true, message: "Verification OTP sent on Email" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

//Verify the Email using OTP
export const verifyEmail = async (req, res) => {
  const { otp } = req.body;
  const userId = req.user.id;

  try {
    const result = await authService.verifyEmailService(userId, otp);
    return res.json(result);
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//To check whether any user is loggedin or not
export const isAuthenticated = async (req, res)=>{
    try {
      return res.json({success: true, message: "User is already loggined "});
    } catch (error) {
         return res.json({success: false, message: error.message});
    }
};

//Send Password reset OTP
export const resetOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const result = await authService.sendResetOtp(email);
    return res.json(result);
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//Reset user Password
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    const result = await authService.resetPasswordService(email, otp, newPassword);
    return res.json(result);
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};
