import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../services/api'
import VideoCard from '../components/VideoCard'
import SubscribeButton from '../components/SubscribeButton'

function Channel() {
  const { username } = useParams()

  const [channel, setChannel] = useState(null)
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [videoLoading, setVideoLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchChannel = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api(
          `/users/c/${username}`
        )

        setChannel(response.data)
      } catch (error) {
        console.error(
          'Failed to fetch channel:',
          error
        )

        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    if (username) {
      fetchChannel()
    }
  }, [username])

  // Fetch channel videos
  useEffect(() => {
    const fetchChannelVideos = async () => {
      try {
        setVideoLoading(true)

        const response = await api('/videos')

        const allVideos = response.data || []

        const channelVideos = allVideos.filter(
          (video) =>
            String(video.owner?._id || video.owner) ===
            String(channel?._id)
        )

        setVideos(channelVideos)
      } catch (error) {
        console.error(
          'Failed to fetch channel videos:',
          error
        )
      } finally {
        setVideoLoading(false)
      }
    }

    if (channel?._id) {
      fetchChannelVideos()
    }
  }, [channel?._id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading channel...
        </p>
      </div>
    )
  }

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

  if (!channel) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Channel not found.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Cover Image */}
      <div className="h-56 w-full bg-gray-300 md:h-72">

        {channel.coverImage ? (
          <img
            src={channel.coverImage}
            alt="Channel cover"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-500">
            No cover image
          </div>
        )}

      </div>

      <div className="mx-auto max-w-6xl px-5 pb-10">

        {/* Channel Header */}
        <div className="rounded-b-xl bg-white px-6 pb-6 shadow-sm">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end">

            {/* Avatar */}
            <div className="-mt-14 flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-red-100 text-4xl font-bold text-red-600">

              {channel.avatar ? (
                <img
                  src={channel.avatar}
                  alt={channel.username || 'User'}
                  className="h-full w-full object-cover"
                />
              ) : (
                channel.username
                  ?.charAt(0)
                  ?.toUpperCase() || 'U'
              )}

            </div>

            {/* Channel Information */}
            <div className="flex-1">

              <h1 className="text-3xl font-bold text-gray-900">
                {channel.username || 'User'}
              </h1>

              {channel.fullName && (
                <p className="mt-1 text-gray-600">
                  {channel.fullName}
                </p>
              )}

              <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">

                <span>
                  {channel.subscribersCount || 0}{' '}
                  subscribers
                </span>

                <span>
                  {channel.channelsSubscribedToCount || 0}{' '}
                  subscriptions
                </span>

              </div>

            </div>

            {/* Subscribe */}
            {channel._id && (
              <div>
                <SubscribeButton
                  channelId={channel._id}
                />
              </div>
            )}

          </div>

        </div>

        {/* Channel Videos */}
        <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-2xl font-bold text-gray-900">
            Videos
          </h2>

          {videoLoading ? (
            <p className="mt-5 text-gray-500">
              Loading videos...
            </p>
          ) : videos.length === 0 ? (
            <p className="mt-5 text-gray-500">
              This channel has no videos yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {videos.map((video) => (
                <VideoCard
                  key={video._id}
                  video={video}
                />
              ))}

            </div>
          )}

        </div>

      </div>

    </div>
  )
}

export default Channel