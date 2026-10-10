import jwt from 'jsonwebtoken';
import { envConfig } from '../config/env.config';

const userAuthMiddleware = async (req, res, next)=>{
    const {authToken} = req.cookies;

    if(!authToken)
    {
        return res.status(401).json({success: false, message: 'Not authorized. Login again'});
    }

    try {
        const decodedToken = jwt.verify(authToken, envConfig.JWT_SECRET);

        if(decodedToken.id)
        {
            req.user = {id: decodedToken.id};
        }
        else
        {
            return res.status(401).json({success: false, message: 'Not authorized. Login again'});
        }
        
        next();

    } catch (error) {
         res.json({success: false, message: error.message});
    }
}

export default userAuthMiddleware;