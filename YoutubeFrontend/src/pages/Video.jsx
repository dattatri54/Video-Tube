import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api'
import CommentSection from '../components/CommentSection'
import SubscribeButton from '../components/SubscribeButton'

function Video() {
  const { videoId } = useParams()

  const [video, setVideo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [liked, setLiked] = useState(false)
  const [likeLoading, setLikeLoading] = useState(false)

  // Check whether current user already liked this video
  const checkIfLiked = async () => {
    try {
      const response = await api('/likes/videos')

      const likedVideos = response.data || []

      const alreadyLiked = likedVideos.some(
        (likedVideo) =>
          String(likedVideo._id) === String(videoId)
      )

      setLiked(alreadyLiked)
    } catch (error) {
      console.error(
        'Failed to check like status:',
        error
      )
    }
  }

  // Fetch video
  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api(`/videos/${videoId}`)

        setVideo(response.data)
      } catch (error) {
        console.error(
          'Failed to fetch video:',
          error
        )

        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    if (videoId) {
      fetchVideo()
    }
  }, [videoId])

  // Check like status
  useEffect(() => {
    if (videoId) {
      checkIfLiked()
    }
  }, [videoId])

  // Like / Unlike
  const handleLike = async () => {
    try {
      setLikeLoading(true)
      setError('')

      await api(`/likes/toggle/v/${videoId}`, {
        method: 'POST',
      })

      setLiked((previous) => !previous)
    } catch (error) {
      console.error(
        'Failed to like video:',
        error
      )

      setError(error.message)
    } finally {
      setLikeLoading(false)
    }
  }

  // Share
  const handleShare = async () => {
    const videoUrl = window.location.href

    try {
      if (navigator.share) {
        await navigator.share({
          title: video.title,
          text: `Watch ${video.title} on VideoTube`,
          url: videoUrl,
        })
      } else {
        await navigator.clipboard.writeText(videoUrl)
        alert('Video link copied!')
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error(
          'Failed to share video:',
          error
        )
      }
    }
  }

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading video...
        </p>
      </div>
    )
  }

  // Error
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="rounded-xl bg-red-50 p-6">
          <p className="font-medium text-red-600">
            {error}
          </p>
        </div>
      </div>
    )
  }

  // Video not found
  if (!video) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Video not found.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-5xl">

        {/* Video player */}
        <div className="overflow-hidden rounded-xl bg-black">
          <video
            src={video.videoFile}
            poster={video.thumbnail}
            controls
            className="aspect-video w-full"
          />
        </div>

        {/* Video title */}
        <h1 className="mt-5 text-2xl font-bold text-gray-900">
          {video.title}
        </h1>

        {/* Video information + Channel */}
        <div className="mt-3 flex flex-wrap items-center gap-4">

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">

            <span>
              {video.views || 0} views
            </span>

            {/* Video Owner / Channel */}
            {video.owner && (
              <span>
                Video by{' '}
                <Link
                  to={`/channel/${encodeURIComponent(
                    video.owner.username
                  )}`}
                  className="font-semibold text-gray-900 hover:text-red-600"
                >
                  {video.owner.username}
                </Link>
              </span>
            )}

          </div>

          {/* Subscribe */}
          {video.owner && (
            <SubscribeButton
              channelId={
                video.owner?._id || video.owner
              }
            />
          )}

        </div>

        {/* Action buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-3">

          {/* Like */}
          <button
            type="button"
            onClick={handleLike}
            disabled={likeLoading}
            className={`rounded-full px-5 py-2 text-sm font-medium text-white ${
              liked
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-900 hover:bg-gray-800'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {likeLoading
              ? 'Loading...'
              : liked
                ? '❤️ Liked'
                : '👍 Like'}
          </button>

          {/* Dislike - UI only */}
          <button
            type="button"
            className="rounded-full bg-gray-200 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
          >
            👎 Dislike
          </button>

          {/* Share */}
          <button
            type="button"
            onClick={handleShare}
            className="rounded-full bg-gray-200 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
          >
            ↗ Share
          </button>

        </div>

        {/* Description */}
        {video.description && (
          <div className="mt-5 rounded-xl bg-white p-5 shadow-sm">

            <h2 className="font-semibold text-gray-900">
              Description
            </h2>

            <p className="mt-2 whitespace-pre-wrap text-gray-600">
              {video.description}
            </p>

          </div>
        )}

        {/* Comments */}
        <CommentSection videoId={videoId} />

      </div>

    </div>
  )
}

export default Video