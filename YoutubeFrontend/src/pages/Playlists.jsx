import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

function Playlists() {
  const { user, loading: userLoading } = useAuth()
  const navigate = useNavigate()

  const [playlists, setPlaylists] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')


  // Get my playlists
  const fetchPlaylists = async () => {
    if (!user?._id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await api(
        `/playlist/user/${user._id}`
      )

      setPlaylists(response.data || [])
    } catch (error) {
      console.error(
        'Failed to fetch playlists:',
        error
      )

      setError(error.message)
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    fetchPlaylists()
  }, [user?._id])


  // Create playlist
  const handleCreate = async (event) => {
    event.preventDefault()

    if (!name.trim() || !description.trim()) {
      setError(
        'Playlist name and description are required'
      )
      return
    }

    try {
      setCreating(true)
      setError('')

      await api('/playlist', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      })

      setName('')
      setDescription('')

      await fetchPlaylists()
    } catch (error) {
      console.error(
        'Failed to create playlist:',
        error
      )

      setError(error.message)
    } finally {
      setCreating(false)
    }
  }


  // Start editing
  const handleEditStart = (playlist) => {
    setEditingId(playlist._id)
    setEditName(playlist.name)
    setEditDescription(playlist.description)
    setError('')
  }


  // Cancel editing
  const handleEditCancel = () => {
    setEditingId(null)
    setEditName('')
    setEditDescription('')
  }


  // Update playlist
  const handleUpdate = async (playlistId) => {
    if (!editName.trim() || !editDescription.trim()) {
      setError(
        'Playlist name and description are required'
      )
      return
    }

    try {
      setError('')

      await api(`/playlist/${playlistId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editName.trim(),
          description: editDescription.trim(),
        }),
      })

      setEditingId(null)
      setEditName('')
      setEditDescription('')

      await fetchPlaylists()
    } catch (error) {
      console.error(
        'Failed to update playlist:',
        error
      )

      setError(error.message)
    }
  }


  // Delete playlist
  const handleDelete = async (playlistId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this playlist?'
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')

      await api(`/playlist/${playlistId}`, {
        method: 'DELETE',
      })

      setPlaylists((previous) =>
        previous.filter(
          (playlist) =>
            playlist._id !== playlistId
        )
      )
    } catch (error) {
      console.error(
        'Failed to delete playlist:',
        error
      )

      setError(error.message)
    }
  }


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
            Please login to view your playlists.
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
            My Playlists
          </h1>

          <p className="mt-2 text-gray-500">
            Create and manage your playlists.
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


        {/* Create Playlist */}
        <div className="rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-gray-900">
            Create Playlist
          </h2>

          <form
            onSubmit={handleCreate}
            className="mt-5 space-y-4"
          >

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Playlist name"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
            />

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Playlist description"
              rows="3"
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
            />

            <button
              type="submit"
              disabled={
                creating ||
                !name.trim() ||
                !description.trim()
              }
              className="rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
            >
              {creating
                ? 'Creating...'
                : 'Create Playlist'}
            </button>

          </form>

        </div>


        {/* Playlists */}
        <div className="mt-8">

          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Your Playlists
          </h2>

          {loading ? (

            <div className="py-10 text-center">
              <p className="text-gray-500">
                Loading playlists...
              </p>
            </div>

          ) : playlists.length === 0 ? (

            <div className="rounded-xl bg-white p-10 text-center shadow-sm">

              <div className="text-5xl">
                📂
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                No playlists yet
              </h3>

              <p className="mt-2 text-gray-500">
                Create your first playlist above.
              </p>

            </div>

          ) : (

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {playlists.map((playlist) => (

                <div
                  key={playlist._id}
                  className="rounded-xl bg-white p-5 shadow-sm"
                >

                  {editingId === playlist._id ? (

                    /* Edit */
                    <div>

                      <input
                        type="text"
                        value={editName}
                        onChange={(event) =>
                          setEditName(
                            event.target.value
                          )
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-red-500"
                      />

                      <textarea
                        value={editDescription}
                        onChange={(event) =>
                          setEditDescription(
                            event.target.value
                          )
                        }
                        rows="3"
                        className="mt-3 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-red-500"
                      />

                      <div className="mt-3 flex gap-2">

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdate(
                              playlist._id
                            )
                          }
                          className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white"
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          onClick={handleEditCancel}
                          className="rounded-lg bg-gray-200 px-3 py-2 text-sm font-medium text-gray-700"
                        >
                          Cancel
                        </button>

                      </div>

                    </div>

                  ) : (

                    /* Normal playlist */
                    <>

                      <h3 className="text-lg font-bold text-gray-900">
                        {playlist.name}
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        {playlist.description}
                      </p>

                      <p className="mt-3 text-sm text-gray-500">
                        {playlist.videos?.length || 0} videos
                      </p>

                      <div className="mt-4 space-y-2">

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/playlist/${playlist._id}`
                            )
                          }
                          className="w-full rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
                        >
                          📂 Open Playlist
                        </button>

                        <div className="flex gap-2">

                          <button
                            type="button"
                            onClick={() =>
                              handleEditStart(
                                playlist
                              )
                            }
                            className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                          >
                            ✏️ Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                playlist._id
                              )
                            }
                            className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                          >
                            🗑️ Delete
                          </button>

                        </div>

                      </div>

                    </>

                  )}

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </div>
  )
}

export default Playlists