import User, { ROLES } from '../models/user.model.js';
import Report from '../models/report.model.js';
import * as listingService from '../services/listing.service.js';
import  ApiError from '../utils/apiError.util.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { getPagination, buildMeta} from '../utils/pagination.util.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* Listing Moderation */
export const getListings = asyncHandler(async(req, res) =>{
    const {listings,meta} =
    await listingService.getListingsForModeration(req.query);

    sendSuccess(res, {
        data: { listings },
        meta,
    });
});

export const approveListing = asyncHandler(async(req, res) =>{
    const listing = await listingService.approveListing(
        req.params.id,
        req.user
    );
    sendSuccess(res, {
        message: 'Listing verified and now public',
        data: { listing },
    });
});

export const rejectListing = asyncHandler(async (req, res) => {
    const listing = await listingService.rejectListing(
        req.params.id,
        req.user,
        req.body.reason

    );
    sendSuccess(res, {
        message: 'Listing rejected',
        data: { listing },

    });
});

export const getUsers = asyncHandler(async(req, res) => {
    const { page,limit,skip } = getPagination(req.query, {
        defaultLimit: 20,
    });
     const filter = {
        ...(req.query.role && { role: req.query.role}),
        ...(req.query.q && {
            $or: [
                {
                    name: new RegExp(escapeRegex(req.query.q), 'i'),
                },
                {
                    email: new RegExp(escapeRegex(req.query.q), 'i'),
                },
            ],
        }),

    };
    const [users, total] = await Promise.all([
        User.find(filter)
        .sort({ createdAt: -1})
        .skip(skip)
        .limit(limit),
        User.countDocuments(filter),
    ]);
    sendSuccess(res, {
        data: { users },
        meta: buildMeta(total, page, limit),
    });
});

export const setUserStatus = asyncHandler(async(req, res) => {
    const user = await User.findById(req.params.id);

    if(!user) {
        throw new ApiError(404, 'User not found.');
    }
    if(user.role === ROLES.ADMIN){
        throw new ApiError(
            400,
            'Admin accounts cannot be deactivated here.'
        );
    }

    user.isActive = req.body.isActive;
     await user.save();

     sendSuccess(res, {
        message: user.isActive ? 'User Activated' : 'User deactivated',
        data: { user },

     });
});
export const getReports =  asyncHandler(async ( req,res ) =>{
    const { page, limit, skip } = getPagination(req.query, {
        defaultLimit: 20,

    });
    const filter = {
        status: req.query.status || 'open',
    };

    const [reports, total] = await Promise.all([
        Report.find(filter)
        .sort({ createdAt: -1})
        .skip(skip)
        .limit(limit)
        .populate('listing', 'title status owner')
        .populate('reporter', 'name email'),
        Report.countDocuments(filter),

    ]);

    sendSuccess(res, {
        data: { reports },
        meta: buildMeta(total, page, limit),

    });
});
 
export const resolveReport = asyncHandler(async ( req, res)=> {
    const report = await Report.findById(req.params.id);

    if (!report){
        throw new ApiError(404, 'Report not found.')
    }
    report.status = req.body.status;
    report.resolutionNote = req.body.resolutionNote;
    report.resolvedBy = req.user._id;

    await report.save();

    sendSuccess(res, {
        message: 'Report updated',
        data: { report },
    });
});


