import UserModel from "../models/user.model";

export const getUserData = async (req, res)=>{
    try {
        const userId = req.user.id;

        const user = await UserModel.findById(userId);

        if(!user)
        {
            return res.status(400).json({success: false, message: 'User Not Found'});
        }

        res.json({success: true, 
            userData:{
                name: user.name,
                role: user.role,
                isAccountVerified: user.isAccountVerified
            }
        });
    } catch (error) {
        res.json({success: false, message: error.message});
    }
}