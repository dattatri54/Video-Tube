import { useEffect, useState } from 'react'
import { api } from '../services/api'
import VideoCard from '../components/VideoCard'

function LikedVideos() {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchLikedVideos = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api('/likes/videos')

        setVideos(response.data || [])
      } catch (error) {
        console.error('Failed to fetch liked videos:', error)
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchLikedVideos()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Liked Videos
          </h1>

          <p className="mt-2 text-gray-500">
            Videos you have liked.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center">
            <p className="text-gray-500">
              Loading liked videos...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-6 text-center">
            <p className="font-medium text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* No liked videos */}
        {!loading && !error && videos.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">

            <div className="text-5xl">
              ❤️
            </div>

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              No liked videos
            </h2>

            <p className="mt-2 text-gray-500">
              Videos you like will appear here.
            </p>

          </div>
        )}

        {/* Liked videos */}
        {!loading && !error && videos.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
  )
}

export default LikedVideos