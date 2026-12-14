import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import VideoCard from '../components/VideoCard'

function Playlist() {
  const { playlistId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [playlist, setPlaylist] = useState(null)
  const [myVideos, setMyVideos] = useState([])

  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  // Get playlist
  const fetchPlaylist = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api(
        `/playlist/${playlistId}`
      )

      setPlaylist(response.data)
    } catch (error) {
      console.error(
        'Failed to fetch playlist:',
        error
      )

      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Get my videos
  const fetchMyVideos = async () => {
    if (!user?._id) return

    try {
      const response = await api('/videos')

      const allVideos = response.data || []

      const videos = allVideos.filter(
        (video) =>
          String(video.owner?._id || video.owner) ===
          String(user._id)
      )

      setMyVideos(videos)
    } catch (error) {
      console.error(
        'Failed to fetch videos:',
        error
      )
    }
  }

  useEffect(() => {
    if (playlistId) {
      fetchPlaylist()
      fetchMyVideos()
    }
  }, [playlistId, user?._id])


  // Add video
  const handleAddVideo = async (videoId) => {
    try {
      setAdding(true)
      setError('')

      const response = await api(
        `/playlist/add/${videoId}/${playlistId}`,
        {
          method: 'PATCH',
        }
      )

      setPlaylist(response.data)
    } catch (error) {
      console.error(
        'Failed to add video:',
        error
      )

      setError(error.message)
    } finally {
      setAdding(false)
    }
  }


  // Remove video
  const handleRemoveVideo = async (videoId) => {
    try {
      setError('')

      const response = await api(
        `/playlist/remove/${videoId}/${playlistId}`,
        {
          method: 'PATCH',
        }
      )

      setPlaylist(response.data)
    } catch (error) {
      console.error(
        'Failed to remove video:',
        error
      )

      setError(error.message)
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading playlist...
        </p>
      </div>
    )
  }


  if (error && !playlist) {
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


  if (!playlist) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Playlist not found.
        </p>
      </div>
    )
  }


  // Videos already in playlist
  const playlistVideoIds = new Set(
    (playlist.videos || []).map(
      (video) =>
        String(video._id || video)
    )
  )


  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-6xl">

        {/* Back */}
        <button
          type="button"
          onClick={() => navigate('/playlists')}
          className="mb-5 rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
        >
          ← Back to Playlists
        </button>


        {/* Playlist information */}
        <div className="rounded-xl bg-white p-6 shadow-sm">

          <h1 className="text-3xl font-bold text-gray-900">
            {playlist.name}
          </h1>

          <p className="mt-2 text-gray-600">
            {playlist.description}
          </p>

          <p className="mt-3 text-sm text-gray-500">
            {playlist.videos?.length || 0} videos
          </p>

        </div>


        {/* Error */}
        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-4">
            <p className="font-medium text-red-600">
              {error}
            </p>
          </div>
        )}


        {/* Playlist videos */}
        <div className="mt-6">

          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Playlist Videos
          </h2>

          {playlist.videos?.length === 0 ? (

            <div className="rounded-xl bg-white p-10 text-center shadow-sm">

              <div className="text-5xl">
                🎬
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                No videos in this playlist
              </h3>

              <p className="mt-2 text-gray-500">
                Add videos from your uploads below.
              </p>

            </div>

          ) : (

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {playlist.videos.map((video) => (

                <div key={video._id}>

                  <VideoCard video={video} />

                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveVideo(
                        video._id
                      )
                    }
                    className="mt-3 w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                  >
                    Remove from Playlist
                  </button>

                </div>

              ))}

            </div>

          )}

        </div>


        {/* Add videos */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-gray-900">
            Add Videos
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Choose from your uploaded videos.
          </p>


          {myVideos.length === 0 ? (

            <p className="mt-5 text-gray-500">
              You haven't uploaded any videos yet.
            </p>

          ) : (

            <div className="mt-5 space-y-3">

              {myVideos.map((video) => {

                const alreadyAdded =
                  playlistVideoIds.has(
                    String(video._id)
                  )

                return (
                  <div
                    key={video._id}
                    className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >

                    <div className="min-w-0">

                      <h3 className="truncate font-semibold text-gray-900">
                        {video.title}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {video.views || 0} views
                      </p>

                    </div>


                    <button
                      type="button"
                      disabled={
                        alreadyAdded ||
                        adding
                      }
                      onClick={() =>
                        handleAddVideo(
                          video._id
                        )
                      }
                      className={`rounded-lg px-4 py-2 text-sm font-medium ${
                        alreadyAdded
                          ? 'bg-gray-200 text-gray-500'
                          : 'bg-red-600 text-white hover:bg-red-700'
                      } disabled:cursor-not-allowed`}
                    >
                      {alreadyAdded
                        ? 'Added'
                        : adding
                          ? 'Adding...'
                          : 'Add to Playlist'}
                    </button>

                  </div>
                )
              })}

            </div>

          )}

        </div>

      </div>

    </div>
  )
}

export default Playlist