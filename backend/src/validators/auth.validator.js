import {body} from 'express-validator';

//Validation for register
export const registerVallidator = [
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