import {body} from 'express-validator';

//Validation for register
export const registerValidator = [
    body('name')
    .trim()
    .isLength({min: 3})
    .withMessage('Name must be at list 3 character long'),

    body('email')
        .isEmail()
        .withMessage('Enter a valid email'),

    body('password')
    .isLength({min: 8})
    .withMessage('Password must be at least 8 characters long')
    
];

export const loginValidator = [
    body('email')
    .isEmail()
    .withMessage('Enter a valid email'),

    body('password')
    .isLength({min: 8})
    .withMessage('Password must be at least 8 characters long')
    
];

const emailField = body('email').isEmail().withMessage('Enter a valid email');
const otpField = body('otp').trim().matches(/^\d{6}$/).withMessage('Enter the 6-digit code');

export const verifySignupValidator = [emailField, otpField];
export const emailOnlyValidator = [emailField];
export const resetPasswordValidator = [
    emailField,
    otpField,
    body('newPassword').isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters long'),
];
export const twoFactorValidator = [body('challenge').notEmpty().withMessage('Please log in again'), otpField];
