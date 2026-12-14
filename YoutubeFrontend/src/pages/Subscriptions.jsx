import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

function Subscriptions() {
  const { user, loading: userLoading } = useAuth()

  const [channels, setChannels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSubscriptions = async () => {
      if (!user?._id) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const response = await api(
          `/subscriptions/my/${user._id}`
        )

        // Backend returns:
        // [{ channel: { _id, username, fullName, avatar } }]

        const subscribedChannels = (response.data || [])
          .map((item) => item.channel)
          .filter(Boolean)

        setChannels(subscribedChannels)

      } catch (error) {
        console.error(
          'Failed to fetch subscriptions:',
          error
        )

        setError(error.message)

      } finally {
        setLoading(false)
      }
    }

    fetchSubscriptions()
  }, [user?._id])

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading...
        </p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="rounded-xl bg-red-50 p-6">
          <p className="font-medium text-red-600">
            Please login to view your subscriptions.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Subscriptions
          </h1>

          <p className="mt-2 text-gray-500">
            Channels you are subscribed to.
          </p>

        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center">
            <p className="text-gray-500">
              Loading subscriptions...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-6">
            <p className="font-medium text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* No subscriptions */}
        {!loading && !error && channels.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">

            <div className="text-5xl">
              📺
            </div>

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              No subscriptions yet
            </h2>

            <p className="mt-2 text-gray-500">
              Channels you subscribe to will appear here.
            </p>

          </div>
        )}

        {/* Subscribed channels */}
        {!loading && !error && channels.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {channels.map((channel) => (

              <Link
                key={channel._id}
                to={`/channel/${encodeURIComponent(channel.username)}`}
                className="block rounded-xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >

                <div className="flex items-center gap-4">

                  {/* Avatar */}
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-100 text-xl font-bold text-red-600">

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

                  {/* Channel information */}
                  <div className="min-w-0">

                    <h2 className="truncate font-semibold text-gray-900">
                      {channel.username || 'User'}
                    </h2>

                    {/* Corrected: fullName */}
                    {channel.fullName && (
                      <p className="mt-1 truncate text-sm text-gray-500">
                        {channel.fullName}
                      </p>
                    )}

                  </div>

                </div>

              </Link>

            ))}

          </div>
        )}

      </div>

    </div>
  )
}

export default Subscriptions