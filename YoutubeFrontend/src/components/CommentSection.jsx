 import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

function CommentSection({ videoId }) {
  const { user } = useAuth()

  const [comments, setComments] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editingContent, setEditingContent] = useState('')
  const [updating, setUpdating] = useState(false)

  const [likedComments, setLikedComments] = useState({})
  const [commentLikeLoading, setCommentLikeLoading] = useState(null)


  // Fetch comments
  const fetchComments = async () => {
    try {
      setLoading(true)
      setError('')

      // Get comments
      const response = await api(`/comments/${videoId}`)

      const fetchedComments = response.data || []

      setComments(fetchedComments)


      // Get comments liked by current user
      const likedResponse = await api('/likes/comments')

      const likedCommentsList = likedResponse.data || []

      const likedState = {}

      // Backend now returns actual comment objects
      likedCommentsList.forEach((comment) => {
        likedState[String(comment._id)] = true
      })

      setLikedComments(likedState)

    } catch (error) {
      console.error(
        'Failed to fetch comments:',
        error
      )

      setError(error.message)

    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    fetchComments()
  }, [videoId])


  // Add comment
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!content.trim()) {
      return
    }

    try {
      setSubmitting(true)
      setError('')

      await api(`/comments/${videoId}`, {
        method: 'POST',
        body: JSON.stringify({
          content: content.trim(),
        }),
      })

      setContent('')

      await fetchComments()

    } catch (error) {
      console.error(
        'Failed to add comment:',
        error
      )

      setError(error.message)

    } finally {
      setSubmitting(false)
    }
  }


  // Edit comment
  const handleEdit = async (commentId) => {
    if (!editingContent.trim()) {
      return
    }

    try {
      setUpdating(true)
      setError('')

      await api(`/comments/c/${commentId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          content: editingContent.trim(),
        }),
      })

      setEditingId(null)
      setEditingContent('')

      await fetchComments()

    } catch (error) {
      console.error(
        'Failed to update comment:',
        error
      )

      setError(error.message)

    } finally {
      setUpdating(false)
    }
  }


  // Delete comment
  const handleDelete = async (commentId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this comment?'
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')

      await api(`/comments/c/${commentId}`, {
        method: 'DELETE',
      })

      await fetchComments()

    } catch (error) {
      console.error(
        'Failed to delete comment:',
        error
      )

      setError(error.message)
    }
  }


  // Like / Unlike comment
  const handleCommentLike = async (commentId) => {
    try {
      setCommentLikeLoading(commentId)
      setError('')

      await api(`/likes/toggle/c/${commentId}`, {
        method: 'POST',
      })

      setLikedComments((previous) => ({
        ...previous,
        [String(commentId)]:
          !previous[String(commentId)],
      }))

    } catch (error) {
      console.error(
        'Failed to like comment:',
        error
      )

      setError(error.message)

    } finally {
      setCommentLikeLoading(null)
    }
  }


  // Check comment ownership
  const isMyComment = (comment) => {
    return (
      user &&
      comment.owner &&
      String(comment.owner._id) === String(user._id)
    )
  }


  return (
    <div className="mt-8 rounded-xl bg-white p-5 shadow-sm">

      {/* Comments heading */}
      <h2 className="text-xl font-bold text-gray-900">
        Comments
      </h2>


      {/* Add comment */}
      <form
        onSubmit={handleSubmit}
        className="mt-5 flex gap-3"
      >

        <input
          type="text"
          value={content}
          onChange={(event) =>
            setContent(event.target.value)
          }
          placeholder="Add a comment..."
          className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
        />

        <button
          type="submit"
          disabled={
            submitting ||
            !content.trim()
          }
          className="rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
        >
          {submitting
            ? 'Posting...'
            : 'Post'}
        </button>

      </form>


      {/* Error */}
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}


      {/* Loading */}
      {loading && (
        <p className="mt-6 text-gray-500">
          Loading comments...
        </p>
      )}


      {/* No comments */}
      {!loading &&
        !error &&
        comments.length === 0 && (
          <p className="mt-6 text-gray-500">
            No comments yet. Be the first to comment!
          </p>
        )}


      {/* Comments list */}
      {!loading &&
        comments.length > 0 && (
          <div className="mt-6 space-y-5">

            {comments.map((comment) => (

              <div
                key={comment._id}
                className="flex gap-3"
              >

                {/* Avatar */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 font-semibold text-red-600">
                  {comment.owner?.username
                    ?.charAt(0)
                    ?.toUpperCase() || 'U'}
                </div>


                {/* Comment content */}
                <div className="flex-1">

                  {/* Username */}
                  <p className="font-semibold text-gray-900">
                    {comment.owner?.username || 'User'}
                  </p>


                  {/* Edit mode */}
                  {editingId === comment._id ? (

                    <div className="mt-2">

                      <input
                        type="text"
                        value={editingContent}
                        onChange={(event) =>
                          setEditingContent(
                            event.target.value
                          )
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                      />

                      <div className="mt-2 flex gap-3">

                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(
                              comment._id
                            )
                          }
                          disabled={
                            updating ||
                            !editingContent.trim()
                          }
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                        >
                          {updating
                            ? 'Saving...'
                            : 'Save'}
                        </button>


                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null)
                            setEditingContent('')
                          }}
                          className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
                        >
                          Cancel
                        </button>

                      </div>

                    </div>

                  ) : (

                    <>
                      {/* Comment text */}
                      <p className="mt-1 text-gray-700">
                        {comment.content}
                      </p>


                      {/* Comment like */}
                      <div className="mt-2">

                        <button
                          type="button"
                          onClick={() =>
                            handleCommentLike(
                              comment._id
                            )
                          }
                          disabled={
                            commentLikeLoading ===
                            comment._id
                          }
                          className={`text-sm font-medium ${
                            likedComments[
                              String(comment._id)
                            ]
                              ? 'text-red-600'
                              : 'text-gray-600'
                          } hover:text-red-600 disabled:opacity-50`}
                        >

                          {commentLikeLoading ===
                          comment._id
                            ? 'Loading...'
                            : likedComments[
                                String(comment._id)
                              ]
                              ? '❤️ Liked'
                              : '🤍 Like'}

                        </button>

                      </div>
                    </>
                  )}


                  {/* My comment actions */}
                  {isMyComment(comment) && (
                    <div className="mt-2 flex gap-3">

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(comment._id)
                          setEditingContent(
                            comment.content
                          )
                        }}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>


                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(
                            comment._id
                          )
                        }
                        className="text-sm font-medium text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>

                    </div>
                  )}

                </div>

              </div>

            ))}

          </div>
        )}

    </div>
  )
}

export default CommentSection