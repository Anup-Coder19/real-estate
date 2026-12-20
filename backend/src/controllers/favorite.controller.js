import Favorite from'../models/favorite.model.js';
import Listing from '../models/listing.model.js';
import ApiError from '../utils/apiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import {sendSuccess,sendCreated} from '../utils/apiResponse.util.js';
import {getPagination, buildMeta} from '../utils/pagination.util.js';

export const addFavorite = asyncHandler(async (req, res) => {
    const listing = await Listing.exists({_id:req.params.listingId,status:'verified'});
    if(!listing) throw new ApiError(404,'Listing not found.');
    // upsert makes this idempotent -saving twice is not an error
    await Favorite.updateOne(
{user:req.user._id,listing:req.params.listingId},
{$setOnInsert:{user:req.user._id,listing:req.params.listingId}},
{upsert:true}
    );
    sendCreated(res,{message:'Saved to favorites'});
});

export const removeFavorite = asyncHandler(async (req, res) => {
    await Favorite.deleteOne({user:req.user._id,listing:req.params.listingId});
    sendSuccess(res,{message:'Removed from favorites'});
});

export const getFavorites = asyncHandler(async (req, res) => {
    const {page,limit,skip} = getPagination(req.query);
    const [favorites,total] = await Promise.all([
        Favorite.find({user:req.user._id})
        .sort({createdAt:-1})
        .skip(skip)
        .limit(limit)
        .populate({path:'listing',select:'-verifiedBy -rejectionReason'}),
        Favorite.countDocuments({user:req.user._id}),
    ]);
    // A listing may have been removed/unpublished since it was saved 
    const listings = favorites.map((f) => f.listing).filter((l) => l && l.status === 'verified');
    sendSuccess(res,{data:{listings},meta:buildMeta(total,page,limit) });
});
