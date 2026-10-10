import contactRequestService from '../services/contactRequest.service.js';
import Listing from '../models/listing.model.js';
import ApiError from '../utils/ApiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import {sendSuccess,sendCreated} from '../utils/apiResponse.util.js';
import {notifyUser} from '../services/notification.service.js';

export const createContactRequest = asyncHandler(async (req, res) => {
    const {ListingId, ...rest} = req.body;
    const Listing = await Listing.findone({_id:ListingId,status:'verified'});
    if(!Listing) throw new ApiError(404,'Listing not found');
    if(Listing.owner.equals(req.user._id)) throw new ApiError(400,'You cannot contact yourself.');

    const contactRequest = await contactRequestService.createContactRequest({...rest,Listing:ListingId,from:req.user._id,to:Listing.owner});
    await notifyUser(Listing.owner,{
        type: 'contact_request',
        title: 'New Contact Request',
        message:'${rest.name} wants to reach you about "${Listing.title}"',
        ListingId: Listing._id,
    });
    sendCreated(res,{message:'contact request sent',data:{request}});
});

//?box  =received (defaut, for owners/agents)| sent
export const getContactRequests = asyncHandler(async (req, res) => {
    const field = req.query.box === 'sent' ? 'from' : 'to';
    const requests = await contactRequest.find({[field]:req.user._id})
    .sort({createdAt:-1})
    .populate('Listing','title images');
    sendSuccess(res,{data:{requests } });
});

export const updateContactRequeststatus = asyncHandler(async (req, res) => {
    const request = await contactRequest.findOne({_id:req.params.id,to:req.user._id});
    if(!request) throw new ApiError(404,'Contact request not found');
    request.status = req.body.status;
    await request.save();
    sendSuccess(res,{message:'Status updated',data:{request}});
});