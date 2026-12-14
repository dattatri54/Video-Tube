import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import VideoCard from '../components/VideoCard'

function Profile() {
  const {
    user,
    setUser,
    loading: userLoading,
  } = useAuth()

  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [deletingId, setDeletingId] = useState(null)
  const [publishingId, setPublishingId] = useState(null)

  const [subscribers, setSubscribers] = useState([])
  const [subscriberLoading, setSubscriberLoading] = useState(true)

  // Account editing
  const [editingAccount, setEditingAccount] = useState(false)
  const [accountFullName, setAccountFullName] = useState('')
  const [accountEmail, setAccountEmail] = useState('')
  const [accountUpdating, setAccountUpdating] = useState(false)

  // Change password
  const [changingPassword, setChangingPassword] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordUpdating, setPasswordUpdating] = useState(false)

  // Avatar
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarUpdating, setAvatarUpdating] = useState(false)

  // Cover image
  const [coverImageFile, setCoverImageFile] = useState(null)
  const [coverImageUpdating, setCoverImageUpdating] = useState(false)

  // Load account values
  useEffect(() => {
    if (user) {
      setAccountFullName(user.fullName || '')
      setAccountEmail(user.email || '')
    }
  }, [user])

  // Fetch my videos
  useEffect(() => {
    const fetchMyVideos = async () => {
      if (!user?._id) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const response = await api('/videos')

        const allVideos = response.data || []

        const myVideos = allVideos.filter(
          (video) =>
            String(video.owner?._id || video.owner) ===
            String(user._id)
        )

        setVideos(myVideos)
      } catch (error) {
        console.error('Failed to fetch my videos:', error)
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMyVideos()
  }, [user?._id])

  // Fetch subscribers
  useEffect(() => {
    const fetchSubscribers = async () => {
      if (!user?._id) {
        setSubscriberLoading(false)
        return
      }

      try {
        setSubscriberLoading(true)

        const response = await api(
          `/subscriptions/u/${user._id}`
        )

        setSubscribers(response.data || [])
      } catch (error) {
        console.error(
          'Failed to fetch subscribers:',
          error
        )
      } finally {
        setSubscriberLoading(false)
      }
    }

    fetchSubscribers()
  }, [user?._id])

  // Delete video
  const handleDelete = async (videoId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this video?'
    )

    if (!confirmed) {
      return
    }

    try {
      setDeletingId(videoId)
      setError('')

      await api(`/videos/${videoId}`, {
        method: 'DELETE',
      })

      setVideos((previousVideos) =>
        previousVideos.filter(
          (video) => video._id !== videoId
        )
      )
    } catch (error) {
      console.error('Failed to delete video:', error)
      setError(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  // Publish / Unpublish
  const handleTogglePublish = async (videoId) => {
    try {
      setPublishingId(videoId)
      setError('')

      const response = await api(
        `/videos/toggle/publish/${videoId}`,
        {
          method: 'PATCH',
        }
      )

      const updatedVideo = response.data

      setVideos((previousVideos) =>
        previousVideos.map((video) =>
          video._id === videoId
            ? updatedVideo
            : video
        )
      )
    } catch (error) {
      console.error(
        'Failed to toggle publish status:',
        error
      )

      setError(error.message)
    } finally {
      setPublishingId(null)
    }
  }

  // Update account details
  const handleUpdateAccount = async (event) => {
    event.preventDefault()

    if (
      !accountFullName.trim() ||
      !accountEmail.trim()
    ) {
      setError('Full name and email are required')
      return
    }

    try {
      setAccountUpdating(true)
      setError('')

      const response = await api(
        '/users/update-account',
        {
          method: 'PATCH',
          body: JSON.stringify({
            fullName: accountFullName.trim(),
            email: accountEmail.trim(),
          }),
        }
      )

      setUser(response.data)
      setEditingAccount(false)

    } catch (error) {
      console.error(
        'Failed to update account:',
        error
      )

      setError(error.message)
    } finally {
      setAccountUpdating(false)
    }
  }

  // Change password
  const handleChangePassword = async (event) => {
    event.preventDefault()

    if (
      !oldPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      setError('All password fields are required')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      return
    }

    try {
      setPasswordUpdating(true)
      setError('')

      await api('/users/change-password', {
        method: 'POST',
        body: JSON.stringify({
          oldPassword,
          newPassword,
        }),
      })

      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setChangingPassword(false)

      alert('Password changed successfully!')

    } catch (error) {
      console.error(
        'Failed to change password:',
        error
      )

      setError(error.message)
    } finally {
      setPasswordUpdating(false)
    }
  }

  // Update avatar
  const handleUpdateAvatar = async () => {
    if (!avatarFile) {
      setError('Please select an avatar image')
      return
    }

    try {
      setAvatarUpdating(true)
      setError('')

      const formData = new FormData()

      formData.append('avatar', avatarFile)

      const response = await api('/users/avatar', {
        method: 'PATCH',
        body: formData,
      })

      setUser(response.data)
      setAvatarFile(null)

      alert('Avatar updated successfully!')

    } catch (error) {
      console.error(
        'Failed to update avatar:',
        error
      )

      setError(error.message)
    } finally {
      setAvatarUpdating(false)
    }
  }

  // Update cover image
  const handleUpdateCoverImage = async () => {
    if (!coverImageFile) {
      setError('Please select a cover image')
      return
    }

    try {
      setCoverImageUpdating(true)
      setError('')

      const formData = new FormData()

      formData.append(
        'coverImage',
        coverImageFile
      )

      const response = await api(
        '/users/cover-image',
        {
          method: 'PATCH',
          body: formData,
        }
      )

      setUser(response.data)
      setCoverImageFile(null)

      alert('Cover image updated successfully!')

    } catch (error) {
      console.error(
        'Failed to update cover image:',
        error
      )

      setError(error.message)
    } finally {
      setCoverImageUpdating(false)
    }
  }

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <p className="text-gray-500">
          Loading profile...
        </p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="rounded-xl bg-red-50 p-6">
          <p className="font-medium text-red-600">
            User information not available.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">

      <div className="mx-auto max-w-5xl">

        {/* Profile Header */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">

          {/* Cover Image */}
          <div className="relative h-48 bg-gray-200">

            {user.coverImage ? (
              <img
                src={user.coverImage}
                alt="Cover"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                No cover image
              </div>
            )}

          </div>

          <div className="p-6">

            <div className="flex flex-col items-center gap-5 sm:flex-row">

              {/* Avatar */}
              <div className="-mt-20 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-red-100 text-3xl font-bold text-red-600">

                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.username || 'User'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.username
                    ?.charAt(0)
                    ?.toUpperCase() || 'U'
                )}

              </div>

              {/* User information */}
              <div>

                <h1 className="text-3xl font-bold text-gray-900">
                  {user.username || 'User'}
                </h1>

                {user.fullName && (
                  <p className="mt-1 text-gray-600">
                    {user.fullName}
                  </p>
                )}

                {user.email && (
                  <p className="mt-2 text-sm text-gray-500">
                    {user.email}
                  </p>
                )}

                {!subscriberLoading && (
                  <p className="mt-2 text-sm font-medium text-gray-600">
                    {subscribers.length} subscriber
                    {subscribers.length !== 1
                      ? 's'
                      : ''}
                  </p>
                )}

              </div>

            </div>

            {/* Avatar upload */}
            <div className="mt-5">

              <label
                htmlFor="avatar-upload"
                className="inline-block cursor-pointer rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
              >
                🖼️ Change Avatar
              </label>

              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  setAvatarFile(
                    event.target.files?.[0] || null
                  )
                  setError('')
                }}
              />

              {avatarFile && (
                <div className="mt-3">

                  <p className="text-sm text-gray-600">
                    Selected: {avatarFile.name}
                  </p>

                  <div className="mt-2 flex gap-3">

                    <button
                      type="button"
                      onClick={handleUpdateAvatar}
                      disabled={avatarUpdating}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                    >
                      {avatarUpdating
                        ? 'Uploading...'
                        : 'Upload Avatar'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarFile(null)
                        setError('')
                      }}
                      disabled={avatarUpdating}
                      className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-60"
                    >
                      Cancel
                    </button>

                  </div>

                </div>
              )}

            </div>

            {/* Cover image upload */}
            <div className="mt-6 border-t pt-5">

              <h3 className="text-lg font-semibold text-gray-900">
                Cover Image
              </h3>

              <div className="mt-3">

                <label
                  htmlFor="cover-image-upload"
                  className="inline-block cursor-pointer rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
                >
                  🖼️ Change Cover Image
                </label>

                <input
                  id="cover-image-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    setCoverImageFile(
                      event.target.files?.[0] || null
                    )
                    setError('')
                  }}
                />

              </div>

              {coverImageFile && (
                <div className="mt-3">

                  <p className="text-sm text-gray-600">
                    Selected: {coverImageFile.name}
                  </p>

                  <div className="mt-2 flex gap-3">

                    <button
                      type="button"
                      onClick={handleUpdateCoverImage}
                      disabled={coverImageUpdating}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                    >
                      {coverImageUpdating
                        ? 'Uploading...'
                        : 'Upload Cover'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCoverImageFile(null)
                        setError('')
                      }}
                      disabled={coverImageUpdating}
                      className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-60"
                    >
                      Cancel
                    </button>

                  </div>

                </div>
              )}

            </div>

          </div>

        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4">
            <p className="text-sm font-medium text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* Account Information */}
        <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <h2 className="text-xl font-bold text-gray-900">
              Account Information
            </h2>

            {!editingAccount && (
              <button
                type="button"
                onClick={() => {
                  setAccountFullName(
                    user.fullName || ''
                  )
                  setAccountEmail(
                    user.email || ''
                  )
                  setError('')
                  setEditingAccount(true)
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                ✏️ Edit Account
              </button>
            )}

          </div>

          {editingAccount ? (
            <form
              onSubmit={handleUpdateAccount}
              className="mt-5 space-y-4"
            >

              <div>
                <label className="text-sm font-medium text-gray-600">
                  Full Name
                </label>

                <input
                  type="text"
                  value={accountFullName}
                  onChange={(event) =>
                    setAccountFullName(event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">
                  Email
                </label>

                <input
                  type="email"
                  value={accountEmail}
                  onChange={(event) =>
                    setAccountEmail(event.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter email"
                />
              </div>

              <div className="flex gap-3">

                <button
                  type="submit"
                  disabled={
                    accountUpdating ||
                    !accountFullName.trim() ||
                    !accountEmail.trim()
                  }
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  {accountUpdating
                    ? 'Saving...'
                    : 'Save Changes'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountFullName(
                      user.fullName || ''
                    )
                    setAccountEmail(
                      user.email || ''
                    )
                    setEditingAccount(false)
                    setError('')
                  }}
                  disabled={accountUpdating}
                  className="rounded-lg bg-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-60"
                >
                  Cancel
                </button>

              </div>

            </form>
          ) : (
            <div className="mt-5 space-y-4">

              <div>
                <p className="text-sm text-gray-500">
                  Username
                </p>

                <p className="mt-1 font-medium text-gray-900">
                  {user.username || 'Not available'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Email
                </p>

                <p className="mt-1 font-medium text-gray-900">
                  {user.email || 'Not available'}
                </p>
              </div>

              {user.fullName && (
                <div>
                  <p className="text-sm text-gray-500">
                    Full Name
                  </p>

                  <p className="mt-1 font-medium text-gray-900">
                    {user.fullName}
                  </p>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Change Password */}
        <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <h2 className="text-xl font-bold text-gray-900">
              Change Password
            </h2>

            {!changingPassword && (
              <button
                type="button"
                onClick={() => {
                  setError('')
                  setChangingPassword(true)
                }}
                className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
              >
                🔐 Change Password
              </button>
            )}

          </div>

          {changingPassword && (
            <form
              onSubmit={handleChangePassword}
              className="mt-5 space-y-4"
            >

              <div>
                <label className="text-sm font-medium text-gray-600">
                  Current Password
                </label>

                <input
                  type="password"
                  value={oldPassword}
                  onChange={(event) =>
                    setOldPassword(event.target.value)
                  }
                  placeholder="Enter current password"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">
                  New Password
                </label>

                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(event.target.value)
                  }
                  placeholder="Enter new password"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">
                  Confirm New Password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Confirm new password"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex gap-3">

                <button
                  type="submit"
                  disabled={
                    passwordUpdating ||
                    !oldPassword ||
                    !newPassword ||
                    !confirmPassword
                  }
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  {passwordUpdating
                    ? 'Changing...'
                    : 'Change Password'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOldPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                    setChangingPassword(false)
                    setError('')
                  }}
                  disabled={passwordUpdating}
                  className="rounded-lg bg-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-60"
                >
                  Cancel
                </button>

              </div>

            </form>
          )}

        </div>

        {/* My Videos */}
        <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-gray-900">
            My Videos
          </h2>

          {loading && (
            <p className="mt-5 text-gray-500">
              Loading your videos...
            </p>
          )}

          {!loading && !error && videos.length === 0 && (
            <p className="mt-5 text-gray-500">
              You haven't uploaded any videos yet.
            </p>
          )}

          {!loading && !error && videos.length > 0 && (
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {videos.map((video) => (
                <div key={video._id}>

                  <VideoCard video={video} />

                  <div className="mt-3 flex flex-wrap gap-3">

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => {
                        window.location.href =
                          `/video/${video._id}/edit`
                      }}
                      className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                      ✏️ Edit
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(video._id)
                      }
                      disabled={
                        deletingId === video._id
                      }
                      className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
                    >
                      {deletingId === video._id
                        ? 'Deleting...'
                        : '🗑️ Delete'}
                    </button>

                    {/* Publish / Unpublish */}
                    <button
                      type="button"
                      onClick={() =>
                        handleTogglePublish(video._id)
                      }
                      disabled={
                        publishingId === video._id
                      }
                      className={`w-full rounded-lg px-4 py-2 text-sm font-medium ${
                        video.isPublished
                          ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {publishingId === video._id
                        ? 'Updating...'
                        : video.isPublished
                          ? '📢 Unpublish'
                          : '📢 Publish'}
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

      </div>

    </div>
  )
}

export default Profile