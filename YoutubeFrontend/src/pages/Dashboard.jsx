import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import VideoCard from '../components/VideoCard'

function Dashboard() {
  const { user, loading: userLoading } = useAuth()

  const [stats, setStats] = useState({
    totalVideos: 0,
    totalViews: 0,
    totalSubscribers: 0,
  })

  const [videos, setVideos] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user?._id) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        // Get channel stats
        const statsResponse = await api(
          '/dashboard/stats'
        )

        const statsData =
          statsResponse.data?.[0] ||
          statsResponse.data ||
          {}

        setStats({
          totalVideos:
            statsData.totalVideos || 0,

          totalViews:
            statsData.totalViews || 0,

          totalSubscribers:
            statsData.totalSubscribers || 0,
        })

        // Get channel videos
        const videosResponse = await api(
          '/dashboard/videos'
        )

        setVideos(
          videosResponse.data || []
        )

      } catch (error) {
        console.error(
          'Failed to fetch dashboard:',
          error
        )

        setError(error.message)

      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [user?._id])


  // Loading
  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading dashboard...
        </p>
      </div>
    )
  }


  // Not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">

        <div className="rounded-xl bg-red-50 p-6">

          <p className="font-medium text-red-600">
            Please login to view dashboard.
          </p>

        </div>

      </div>
    )
  }


  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your channel and view your statistics.
          </p>

        </div>


        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4">

            <p className="font-medium text-red-600">
              {error}
            </p>

          </div>
        )}


        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* Total Videos */}
          <div className="rounded-xl bg-white p-6 shadow-sm">

            <p className="text-sm font-medium text-gray-500">
              Total Videos
            </p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {stats.totalVideos}
            </p>

          </div>


          {/* Total Views */}
          <div className="rounded-xl bg-white p-6 shadow-sm">

            <p className="text-sm font-medium text-gray-500">
              Total Views
            </p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {stats.totalViews}
            </p>

          </div>


          {/* Subscribers */}
          <div className="rounded-xl bg-white p-6 shadow-sm">

            <p className="text-sm font-medium text-gray-500">
              Total Subscribers
            </p>

            <p className="mt-2 text-3xl font-bold text-gray-900">
              {stats.totalSubscribers}
            </p>

          </div>

        </div>


        {/* My Videos */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-gray-900">
            My Videos
          </h2>


          {videos.length === 0 ? (

            <p className="mt-5 text-gray-500">
              You haven't uploaded any videos yet.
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

export default Dashboard