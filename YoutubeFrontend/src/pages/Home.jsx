import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import VideoCard from '../components/VideoCard'

function Home() {
  const { user, loading: userLoading } = useAuth()

  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Wait until authentication status is known
    if (userLoading) {
      return
    }

    // Don't call protected /videos endpoint when logged out
    if (!user?._id) {
      setVideos([])
      setLoading(false)
      setError('')
      return
    }

    const fetchVideos = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api('/videos')

        const publishedVideos = (response.data || []).filter(
          (video) => video.isPublished === true
        )

        setVideos(publishedVideos)
      } catch (error) {
        console.error(
          'Failed to fetch videos:',
          error
        )

        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchVideos()
  }, [user?._id, userLoading])


  // Authentication loading
  if (userLoading) {
    return (
      <div className="min-h-[calc(100vh-73px)] bg-gray-100 p-5 md:p-8">

        <div className="flex min-h-[300px] items-center justify-center">

          <p className="text-gray-500">
            Loading...
          </p>

        </div>

      </div>
    )
  }


  return (
    <div className="min-h-[calc(100vh-73px)] bg-gray-100">

      <main className="min-w-0 flex-1 p-5 md:p-8">

        {/* Page Header */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Explore Videos
          </h1>

          <p className="mt-2 text-gray-500">
            Discover videos from the VideoTube community.
          </p>

        </div>


        {/* Logged out */}
        {!user && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">

            <div className="text-5xl">
              🔒
            </div>

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              Login to watch videos
            </h2>

            <p className="mt-2 text-gray-500">
              Please login to explore and watch videos.
            </p>

          </div>
        )}


        {/* Logged in content */}
        {user && (
          <>

            {/* Category buttons */}
            <div className="mb-8 flex gap-3 overflow-x-auto pb-2">

              <button
                type="button"
                className="whitespace-nowrap rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white"
              >
                All
              </button>

              <button
                type="button"
                className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm text-gray-700 shadow-sm hover:bg-gray-200"
              >
                Music
              </button>

              <button
                type="button"
                className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm text-gray-700 shadow-sm hover:bg-gray-200"
              >
                Gaming
              </button>

              <button
                type="button"
                className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm text-gray-700 shadow-sm hover:bg-gray-200"
              >
                Education
              </button>

              <button
                type="button"
                className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm text-gray-700 shadow-sm hover:bg-gray-200"
              >
                Technology
              </button>

            </div>


            {/* Loading */}
            {loading && (
              <div className="py-20 text-center">

                <p className="text-gray-500">
                  Loading videos...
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


            {/* No videos */}
            {!loading &&
              !error &&
              videos.length === 0 && (
                <div className="rounded-xl bg-white p-10 text-center shadow-sm">

                  <h2 className="text-xl font-semibold text-gray-800">
                    No videos found
                  </h2>

                  <p className="mt-2 text-gray-500">
                    Upload a video to see it here.
                  </p>

                </div>
              )}


            {/* Videos */}
            {!loading &&
              !error &&
              videos.length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                  {videos.map((video) => (
                    <VideoCard
                      key={video._id}
                      video={video}
                    />
                  ))}

                </div>
              )}

          </>
        )}

      </main>

    </div>
  )
}

export default Home