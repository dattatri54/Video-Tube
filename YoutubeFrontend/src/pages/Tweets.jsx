import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Tweets() {
  const { user, loading: userLoading } = useAuth()

  const [allTweets, setAllTweets] = useState([])
  const [myTweets, setMyTweets] = useState([])

  const [content, setContent] = useState('')

  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')


  // Fetch all tweets + my tweets + liked tweets
  const fetchTweets = async () => {
    if (!user?._id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      // Get all tweets
      const allResponse = await api('/tweets')

      // Get my tweets
      const myResponse = await api(
        `/tweets/user/${user._id}`
      )

      // Get tweets liked by current user
      const likedResponse = await api('/likes/tweets')

      const likedTweets = likedResponse.data || []

      // Get IDs of liked tweets
      const likedTweetIds = new Set(
        likedTweets.map((tweet) =>
          String(tweet._id)
        )
      )

      // Add liked status
      const addLikeStatus = (tweetList) => {
        return (tweetList || []).map((tweet) => ({
          ...tweet,
          liked: likedTweetIds.has(
            String(tweet._id)
          ),
        }))
      }

      setAllTweets(
        addLikeStatus(allResponse.data)
      )

      setMyTweets(
        addLikeStatus(myResponse.data)
      )

    } catch (error) {
      console.error(
        'Failed to fetch tweets:',
        error
      )

      setError(error.message)

    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    fetchTweets()
  }, [user?._id])


  // Create Tweet
  const handleCreateTweet = async (event) => {
    event.preventDefault()

    if (!content.trim()) {
      return
    }

    try {
      setCreating(true)
      setError('')
      setSuccess('')

      await api('/tweets', {
        method: 'POST',
        body: JSON.stringify({
          content: content.trim(),
        }),
      })

      setContent('')

      setSuccess(
        'Tweet created successfully'
      )

      await fetchTweets()

    } catch (error) {
      console.error(
        'Failed to create tweet:',
        error
      )

      setError(error.message)

    } finally {
      setCreating(false)
    }
  }


  // Start Edit
  const handleEditStart = (tweet) => {
    setEditingId(tweet._id)
    setEditContent(tweet.content)

    setError('')
    setSuccess('')
  }


  // Cancel Edit
  const handleEditCancel = () => {
    setEditingId(null)
    setEditContent('')
  }


  // Update Tweet
  const handleUpdateTweet = async (tweetId) => {
    if (!editContent.trim()) {
      return
    }

    try {
      setError('')
      setSuccess('')

      await api(`/tweets/${tweetId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          content: editContent.trim(),
        }),
      })

      setEditingId(null)
      setEditContent('')

      setSuccess(
        'Tweet updated successfully'
      )

      await fetchTweets()

    } catch (error) {
      console.error(
        'Failed to update tweet:',
        error
      )

      setError(error.message)
    }
  }


  // Delete Tweet
  const handleDeleteTweet = async (tweetId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this tweet?'
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')
      setSuccess('')

      await api(`/tweets/${tweetId}`, {
        method: 'DELETE',
      })

      setSuccess(
        'Tweet deleted successfully'
      )

      await fetchTweets()

    } catch (error) {
      console.error(
        'Failed to delete tweet:',
        error
      )

      setError(error.message)
    }
  }


  // Like / Unlike Tweet
  const handleLikeTweet = async (tweetId) => {
    try {
      setError('')

      await api(
        `/likes/toggle/t/${tweetId}`,
        {
          method: 'POST',
        }
      )

      // Update All Tweets
      setAllTweets((previousTweets) =>
        previousTweets.map((tweet) =>
          tweet._id === tweetId
            ? {
                ...tweet,
                liked: !tweet.liked,
              }
            : tweet
        )
      )

      // Update My Tweets
      setMyTweets((previousTweets) =>
        previousTweets.map((tweet) =>
          tweet._id === tweetId
            ? {
                ...tweet,
                liked: !tweet.liked,
              }
            : tweet
        )
      )

    } catch (error) {
      console.error(
        'Failed to like tweet:',
        error
      )

      setError(error.message)
    }
  }


  // Tweet Card
  const renderTweet = (tweet) => {

    // Correct owner check
    const isMyTweet =
      String(tweet.owner?._id || tweet.owner) ===
      String(user._id)

    return (
      <div
        key={tweet._id}
        className="rounded-xl bg-white p-5 shadow-sm"
      >

        {editingId === tweet._id ? (

          <div>

            <textarea
              value={editContent}
              onChange={(event) =>
                setEditContent(
                  event.target.value
                )
              }
              rows="4"
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
            />

            <div className="mt-3 flex gap-3">

              <button
                type="button"
                onClick={() =>
                  handleUpdateTweet(
                    tweet._id
                  )
                }
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Save
              </button>

              <button
                type="button"
                onClick={handleEditCancel}
                className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
              >
                Cancel
              </button>

            </div>

          </div>

        ) : (

          <>
            <p className="whitespace-pre-wrap text-gray-800">
              {tweet.content}
            </p>

            <p className="mt-3 text-xs text-gray-400">
              {new Date(
                tweet.createdAt
              ).toLocaleString()}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">

              {/* Like */}
              <button
                type="button"
                onClick={() =>
                  handleLikeTweet(
                    tweet._id
                  )
                }
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  tweet.liked
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {tweet.liked
                  ? '❤️ Liked'
                  : '🤍 Like'}
              </button>


              {/* Edit/Delete only for own tweet */}
              {isMyTweet && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleEditStart(
                        tweet
                      )
                    }
                    className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                  >
                    ✏️ Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteTweet(
                        tweet._id
                      )
                    }
                    className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    🗑️ Delete
                  </button>
                </>
              )}

            </div>
          </>
        )}

      </div>
    )
  }


  // User loading
  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading...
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
            Please login to use Tweets.
          </p>

        </div>

      </div>
    )
  }


  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Tweets
          </h1>

          <p className="mt-2 text-gray-500">
            Share your thoughts with the community.
          </p>

        </div>


        {/* Create Tweet */}
        <div className="rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-xl font-semibold text-gray-900">
            Create Tweet
          </h2>

          <form
            onSubmit={handleCreateTweet}
            className="mt-4"
          >

            <textarea
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              placeholder="What's happening?"
              rows="4"
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

            <div className="mt-3 flex justify-end">

              <button
                type="submit"
                disabled={
                  creating ||
                  !content.trim()
                }
                className="rounded-lg bg-red-600 px-5 py-2 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
              >
                {creating
                  ? 'Posting...'
                  : 'Post Tweet'}
              </button>

            </div>

          </form>

        </div>


        {/* Success */}
        {success && (
          <div className="mt-5 rounded-lg bg-green-50 px-4 py-3 text-green-600">
            {success}
          </div>
        )}


        {/* Error */}
        {error && (
          <div className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-red-600">
            {error}
          </div>
        )}


        {/* Loading */}
        {loading ? (

          <div className="py-20 text-center">

            <p className="text-gray-500">
              Loading tweets...
            </p>

          </div>

        ) : (

          <>
            {/* All Tweets */}
            <div className="mt-8">

              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                🌎 All Tweets
              </h2>

              {allTweets.length === 0 ? (

                <div className="rounded-xl bg-white p-8 text-center shadow-sm">

                  <p className="text-gray-500">
                    No tweets yet.
                  </p>

                </div>

              ) : (

                <div className="space-y-4">

                  {allTweets.map(renderTweet)}

                </div>

              )}

            </div>


            {/* My Tweets */}
            <div className="mt-10">

              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                👤 My Tweets
              </h2>

              {myTweets.length === 0 ? (

                <div className="rounded-xl bg-white p-8 text-center shadow-sm">

                  <p className="text-gray-500">
                    You haven't created any tweets yet.
                  </p>

                </div>

              ) : (

                <div className="space-y-4">

                  {myTweets.map(renderTweet)}

                </div>

              )}

            </div>

          </>

        )}

      </div>

    </div>
  )
}

export default Tweets