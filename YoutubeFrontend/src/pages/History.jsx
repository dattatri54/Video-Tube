import { useEffect, useState } from 'react'
import { api } from '../services/api'
import VideoCard from '../components/VideoCard'

function History() {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api('/users/history')

        setVideos(response.data || [])
      } catch (error) {
        console.error(
          'Failed to fetch watch history:',
          error
        )

        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading watch history...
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

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-6xl">

        <div className="rounded-xl bg-white p-6 shadow-sm">

          <h1 className="text-2xl font-bold text-gray-900">
            Watch History
          </h1>

          <p className="mt-1 text-gray-500">
            Videos you have watched.
          </p>

          {videos.length === 0 ? (
            <p className="mt-8 text-gray-500">
              Your watch history is empty.
            </p>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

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

export default History