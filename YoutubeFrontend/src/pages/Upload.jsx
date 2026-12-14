import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'

function Upload() {
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [videoFile, setVideoFile] = useState(null)
  const [thumbnail, setThumbnail] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

    if (!videoFile) {
      setError('Please select a video file.')
      return
    }

    if (!thumbnail) {
      setError('Please select a thumbnail.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setSuccess('')

      const formData = new FormData()

      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('videoFile', videoFile)
      formData.append('thumbnail', thumbnail)

      const response = await api('/videos', {
        method: 'POST',
        body: formData,
      })

      console.log('VIDEO UPLOAD RESPONSE:', response.data)

      setSuccess('Video uploaded successfully!')

      setTitle('')
      setDescription('')
      setVideoFile(null)
      setThumbnail(null)

      // Reset file inputs
      event.target.reset()

      // Go to home after upload
      setTimeout(() => {
        navigate('/')
      }, 1000)

    } catch (error) {
      console.error('Failed to upload video:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-6">

          <h1 className="text-3xl font-bold text-gray-900">
            Upload Video
          </h1>

          <p className="mt-2 text-gray-500">
            Share your video with the VideoTube community.
          </p>

        </div>

        {/* Upload form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white p-6 shadow-sm"
        >

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Video Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter video title"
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
              placeholder="Enter video description"
              rows="5"
              className="mt-2 w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>

          {/* Video file */}
          <div className="mt-5">
            <label className="block text-sm font-medium text-gray-700">
              Video File
            </label>

            <input
              type="file"
              accept="video/*"
              onChange={(event) => {
                setVideoFile(event.target.files[0] || null)
              }}
              className="mt-2 block w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-700"
            />

            {videoFile && (
              <p className="mt-2 text-sm text-gray-500">
                Selected: {videoFile.name}
              </p>
            )}
          </div>

          {/* Thumbnail */}
          <div className="mt-5">
            <label className="block text-sm font-medium text-gray-700">
              Thumbnail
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

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
          >
            {loading ? 'Uploading...' : 'Upload Video'}
          </button>

        </form>

      </div>

    </div>
  )
}

export default Upload