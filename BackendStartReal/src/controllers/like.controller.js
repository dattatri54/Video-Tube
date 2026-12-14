import mongoose from "mongoose";
import { Like } from "../models/like.model.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleVideoLike = asyncHandler(async (req, res) => {

    const { videoId } = req.params;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video id");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    const liked = await Like.findOne({
        likedBy: req.user._id,
        video: videoId
    });

    if (liked) {

        await Like.findByIdAndDelete(liked._id);

        return res.status(200).json(
            new ApiResponse(
                200,
                {},
                "Video unliked successfully"
            )
        );
    }

    const like = await Like.create({
        likedBy: req.user._id,
        video: videoId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            like,
            "Video liked successfully"
        )
    );

});

//toggle comment like
const toggleCommentLike = asyncHandler(async (req, res) => {

    const { commentId } = req.params;

    if (!mongoose.isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid comment id");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(404, "Comment not found");
    }

    const liked = await Like.findOne({
        likedBy: req.user._id,
        comment: commentId
    });

    if (liked) {

        await Like.findByIdAndDelete(liked._id);

        return res.status(200).json(
            new ApiResponse(
                200,
                {},
                "Comment unliked successfully"
            )
        );
    }

    const like = await Like.create({
        likedBy: req.user._id,
        comment: commentId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            like,
            "Comment liked successfully"
        )
    );

});

//togle twit like
const toggleTweetLike = asyncHandler(async (req, res) => {

    const { tweetId } = req.params;

    if (!mongoose.isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweet id");
    }

    const tweet = await Tweet.findById(tweetId);

    if (!tweet) {
        throw new ApiError(404, "Tweet not found");
    }

    const liked = await Like.findOne({
        likedBy: req.user._id,
        tweet: tweetId
    });

    if (liked) {

        await Like.findByIdAndDelete(liked._id);

        return res.status(200).json(
            new ApiResponse(
                200,
                {},
                "Tweet unliked successfully"
            )
        );
    }

    const like = await Like.create({
        likedBy: req.user._id,
        tweet: tweetId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            like,
            "Tweet liked successfully"
        )
    );

});

//get Liked videos
const getLikedVideos = asyncHandler(async (req, res) => {

    const likedVideos = await Like.aggregate([
        {
            $match: {
                likedBy: new mongoose.Types.ObjectId(req.user._id),
                video: { $exists: true }
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video"
            }
        },
        {
            $unwind: "$video"
        },
        {
            $replaceRoot: {
                newRoot: "$video"
            }
        }
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            likedVideos,
            "Liked videos fetched successfully"
        )
    );

});

export {
    toggleVideoLike,
    toggleCommentLike,
    toggleTweetLike,
    getLikedVideos
}