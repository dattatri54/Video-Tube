import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

function LikedComments() {
  const { user, loading: userLoading } = useAuth()

  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchLikedComments = async () => {
      if (!user?._id) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const response = await api('/likes/comments')

        setComments(response.data || [])
      } catch (error) {
        console.error(
          'Failed to fetch liked comments:',
          error
        )

        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchLikedComments()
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
            Please login to view your liked comments.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Liked Comments
          </h1>

          <p className="mt-2 text-gray-500">
            Comments you have liked.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center">
            <p className="text-gray-500">
              Loading liked comments...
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

        {/* No liked comments */}
        {!loading && !error && comments.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">

            <div className="text-5xl">
              ❤️
            </div>

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              No liked comments
            </h2>

            <p className="mt-2 text-gray-500">
              Comments you like will appear here.
            </p>

          </div>
        )}

        {/* Liked comments */}
        {!loading && !error && comments.length > 0 && (
          <div className="space-y-4">

            {comments.map((comment) => (

              <div
                key={comment._id}
                className="rounded-xl bg-white p-5 shadow-sm"
              >

                <div className="flex gap-4">

                  {/* Avatar */}
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-100 font-semibold text-red-600">

                    {comment.owner?.avatar ? (
                      <img
                        src={comment.owner.avatar}
                        alt={comment.owner.username || 'User'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      comment.owner?.username
                        ?.charAt(0)
                        ?.toUpperCase() || 'U'
                    )}

                  </div>

                  {/* Comment information */}
                  <div className="min-w-0 flex-1">

                    <p className="font-semibold text-gray-900">
                      {comment.owner?.username || 'User'}
                    </p>

                    <p className="mt-2 text-gray-700">
                      {comment.content}
                    </p>

                    {comment.video && (
                      <Link
                        to={`/video/${comment.video}`}
                        className="mt-3 inline-block text-sm font-medium text-red-600 hover:text-red-700"
                      >
                        Watch video →
                      </Link>
                    )}

                  </div>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  )
}

export default LikedComments