import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

function LikedTweets() {
  const { user, loading: userLoading } = useAuth()

  const [tweets, setTweets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch liked tweets
  const fetchLikedTweets = async () => {
    if (!user?._id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await api('/likes/tweets')

      setTweets(response.data || [])
    } catch (error) {
      console.error(
        'Failed to fetch liked tweets:',
        error
      )

      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLikedTweets()
  }, [user?._id])


  // Like / Unlike
  const handleToggleLike = async (tweetId) => {
    try {
      setError('')

      await api(
        `/likes/toggle/t/${tweetId}`,
        {
          method: 'POST'
        }
      )

      // Remove from liked tweets after unlike
      setTweets((previousTweets) =>
        previousTweets.filter(
          (tweet) => tweet._id !== tweetId
        )
      )

    } catch (error) {
      console.error(
        'Failed to toggle tweet like:',
        error
      )

      setError(error.message)
    }
  }


  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading liked tweets...
        </p>
      </div>
    )
  }


  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="rounded-xl bg-red-50 p-6">
          <p className="font-medium text-red-600">
            Please login to view liked tweets.
          </p>
        </div>
      </div>
    )
  }


  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-4xl">

        <h1 className="text-3xl font-bold text-gray-900">
          Liked Tweets
        </h1>

        <p className="mt-2 text-gray-500">
          Tweets you have liked.
        </p>


        {/* Error */}
        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4">
            <p className="font-medium text-red-600">
              {error}
            </p>
          </div>
        )}


        {/* Empty */}
        {tweets.length === 0 && !error && (
          <div className="mt-6 rounded-xl bg-white p-10 text-center shadow-sm">

            <div className="text-5xl">
              ❤️
            </div>

            <h2 className="mt-4 text-lg font-semibold text-gray-800">
              No liked tweets
            </h2>

            <p className="mt-2 text-gray-500">
              Tweets you like will appear here.
            </p>

          </div>
        )}


        {/* Tweets */}
        {tweets.length > 0 && (
          <div className="mt-6 space-y-4">

            {tweets.map((tweet) => (

              <div
                key={tweet._id}
                className="rounded-xl bg-white p-5 shadow-sm"
              >

                <p className="whitespace-pre-wrap text-gray-900">
                  {tweet.content}
                </p>


                <p className="mt-3 text-xs text-gray-400">
                  {new Date(
                    tweet.createdAt
                  ).toLocaleString()}
                </p>


                {/* Like button */}
                <div className="mt-4">

                  <button
                    type="button"
                    onClick={() =>
                      handleToggleLike(
                        tweet._id
                      )
                    }
                    className="rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-200"
                  >
                    ❤️ Liked
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  )
}

export default LikedTweets