import Listing from '../models/listing.index.js';
import Favorite from '../models/favorite.model.js';
import Schedule from '../models/scheduleVisit.model.js';
import ContactRequest from '../models/contactRequest.model.js';
import Notification from '../models/notification.model.js';
import Report from '../models/report.model.js';
import User, { ROLES } from '../models/user.model.js';
import asyncHandler from '../utils/asyncHandler.util.js';
import { sendSuccess} from '../utils/apiResponse.util.js';
import ScheduleVisit from '../models/scheduleVisit.model.js';

const countByStatus = async(match) => {
    const rows = await Listing.aggregate([
        {
            $match: match,

        },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                views: { $sum: '$views'},

            },
        },
    ]);
    const byStatus = {
        draft:0,
        pending: 0,
        verified: 0,
        rejected: 0,
    };

    let totalViews = 0;
    rows.forEach((r) => {
        byStatus[r._id] = r.count;
        totalViews += r.views;
    });
    return { byStatus, totalViews};
};

export const getDashboard = asyncHandler(async(req,res) => {
    const user = req.user;

    const unreadNotificationsn = await Notification.countDocuments({
        user:user._id,
        isRead: false,

    });
    let stats;

    if(user.role === ROLES.ADMIN) {
        const { byStatus } = await countByStatus({});
         const [totalUsers,openReports] = await Promise.all([
            User.countDocuments(),
            Report.countDocuments({ status: 'open' }),

         ]);
        stats = {
            totalUsers,
            listings: byStatus,
            pendingVerification: byStatus.pending,
            openReports,
        };
    }else if (user.role === ROLES.SEEKER) {
        const [favorites, upcomingVisits, contactRequestsSent] = 
        await Promise.all([
            Favorite.countDocuments({ user: user._id}),

            ScheduleVisit.countDocuments({
                seeker: user._id,
                status: { $in: ['pending', 'confirmed']},
                preferredDate: { $gate: new Date() },
            }),
            ContactRequest.countDocuments({ from: user._id}),

        ]);
        stats = {
            favorites,
            upcomingVisits,
            contactRequestsSent,

        };

    }else{
        const { byStatus, totalViews } = await countByStatus({
            owner: user._id,
        });
        const [pendingVisits, newContactRequests] = await Promise.all([
            ScheduleVisit.countDocuments({
                owner: user._id,
                status: 'pending',

            }),
            ContactRequest.countDocuments({
                to: user._id,
                status: 'new',
            }),
        ]);
        stats = {
            listing: byStatus,
            totalViews,
            pendingVisits,
            newContactRequests,
        };
    }
    sendSuccess(res, {
        data: {
            role: user.role,
            unreadNotifications,
            stats,
        },
    });
});