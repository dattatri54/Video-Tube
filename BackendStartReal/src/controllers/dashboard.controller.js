 import mongoose from "mongoose";
import { Video } from "../models/video.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getChannelStats = asyncHandler(async (req, res) => {

    const channelId = req.user._id;

     const stats = await Video.aggregate([
    {
        $match: {
            owner: new mongoose.Types.ObjectId(channelId)
        }
    },
    {
        $group: {
            _id: "$owner",
            totalVideos: {
                $sum: 1
            },
            totalViews: {
                $sum: "$views"
            }
        }
    },
    {
        $lookup: {
            from: "subscriptions",
            localField: "_id",
            foreignField: "channel",
            as: "subscribers"
        }
    },
    {
        $addFields: {
            totalSubscribers: {
                $size: "$subscribers"
            }
        }
    },
    {
        $project: {
            _id: 0,
            subscribers: 0
        }
    }
]);
    
    return res.status(200).json(
        new ApiResponse(
            200,
            stats,
            "Channel stats fetched successfully"
        )
    );

});

//get channel video
const getChannelVideos = asyncHandler(async (req, res) => {

    const channelId = req.user._id;

    const videos = await Video.find({
        owner: channelId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            videos,
            "Channel videos fetched successfully"
        )
    );

});

export {
    getChannelStats,
    getChannelVideos
};