import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../services/api'

function EditVideo() {
  const { videoId } = useParams()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [currentThumbnail, setCurrentThumbnail] = useState('')
  const [thumbnail, setThumbnail] = useState(null)

  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Fetch existing video
  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api(`/videos/${videoId}`)

        const video = response.data

        setTitle(video.title || '')
        setDescription(video.description || '')
        setCurrentThumbnail(video.thumbnail || '')
      } catch (error) {
        console.error('Failed to fetch video:', error)
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchVideo()
  }, [videoId])

  // Update video
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!title.trim()) {
      setError('Please enter a video title.')
      return
    }

    if (!description.trim()) {
      setError('Please enter a video description.')
      return
    }

    try {
      setUpdating(true)
      setError('')
      setSuccess('')

      const formData = new FormData()

      formData.append('title', title.trim())
      formData.append('description', description.trim())

      if (thumbnail) {
        formData.append('thumbnail', thumbnail)
      }

      await api(`/videos/${videoId}`, {
        method: 'PATCH',
        body: formData,
      })

      setSuccess('Video updated successfully!')

      setTimeout(() => {
        navigate(`/video/${videoId}`)
      }, 1000)
    } catch (error) {
      console.error('Failed to update video:', error)
      setError(error.message)
    } finally {
      setUpdating(false)
    }
  }

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading video...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Edit Video
          </h1>

          <p className="mt-2 text-gray-500">
            Update your video information.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white p-6 shadow-sm"
        >

          {/* Current thumbnail */}
          {currentThumbnail && (
            <div>
              <p className="text-sm font-medium text-gray-700">
                Current Thumbnail
              </p>

              <img
                src={currentThumbnail}
                alt="Current thumbnail"
                className="mt-3 aspect-video w-full max-w-md rounded-lg object-cover"
              />
            </div>
          )}

          {/* Title */}
          <div className="mt-5">
            <label className="block text-sm font-medium text-gray-700">
              Video Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>

          {/* Description */}
          <div className="mt-5">
            <label className="block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows="6"
              className="mt-2 w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>

          {/* New thumbnail */}
          <div className="mt-5">
            <label className="block text-sm font-medium text-gray-700">
              New Thumbnail
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                setThumbnail(event.target.files[0] || null)
              }}
              className="mt-2 block w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-700"
            />

            {thumbnail && (
              <p className="mt-2 text-sm text-gray-500">
                Selected: {thumbnail.name}
              </p>
            )}

            <p className="mt-2 text-xs text-gray-400">
              Leave empty if you don't want to change the thumbnail.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-lg bg-red-50 p-4">
              <p className="text-sm font-medium text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="mt-5 rounded-lg bg-green-50 p-4">
              <p className="text-sm font-medium text-green-600">
                {success}
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="mt-6 flex gap-3">

            <button
              type="submit"
              disabled={updating}
              className="rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
            >
              {updating ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={() => navigate(`/video/${videoId}`)}
              className="rounded-lg bg-gray-200 px-5 py-3 font-medium text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default EditVideo