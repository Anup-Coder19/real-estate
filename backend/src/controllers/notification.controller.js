import Notification from'../models/notification.model.js';
import ApiError from '../utils/ApiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import {sendSuccess} from '../utils/apiResponse.util.js';
import {getpagination, buildMeta} from '../utils/pagination.util.js';

export const getNotifications = asyncHandler(async (req, res) => {
    const {page,limit,skip} = getpagination(req.query);
    const filter = {user:req.user._id};
    const [notifications,total, unreadCount] = await Promise.all([
        Notification.find(filter).sort({createdAt:-1}).skip(skip).limit(limit),
        Notification.countDocuments(filter),
        Notification.countDocuments({...filter,read:false}),
    ]);
    sendSuccess(res,{data:{notifications,unreadCount},meta:buildMeta(total,page,limit) });
});

export const markAsRead = asyncHandler(async (req, res) => {
    const n = await Notification.findOneAndUpdate(
        {_id:req.params.id,user:req.user._id},
        {isRead:true},
        {new:true}
    );
    if(!n) throw new ApiError(404,'Notification not found.');
    sendSuccess(res,{data:{notification:n}});
});

export const markAllAsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany({user:req.user._id,isRead:false},{isRead:true});
    sendSuccess(res,{message:'All notifications marked as read'});
});