import { useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Video from './pages/Video'
import Profile from './pages/Profile'
import Upload from './pages/Upload'
import EditVideo from './pages/EditVideo'
import LikedVideos from './pages/LikedVideos'
import LikedComments from './pages/LikedComments'
import Subscriptions from './pages/Subscriptions'
import Channel from './pages/Channel'
import History from './pages/History'
import Tweets from './pages/Tweets'
import Playlists from './pages/Playlists'
import Playlist from './pages/Playlist'
import LikedTweets from './pages/LikedTweets'
import Dashboard from './pages/Dashboard'


function AppContent() {
  const { user, loading, logout } = useAuth()

  const navigate = useNavigate()

  const [search, setSearch] = useState('')


  // Search channel
  const handleSearch = (event) => {
    event.preventDefault()

    const username = search.trim()

    if (!username) {
      return
    }

    navigate(
      `/channel/${encodeURIComponent(username)}`
    )

    setSearch('')
  }


  // Logout
  const handleLogout = async () => {
    try {
      await logout()

      navigate('/login')

    } catch (error) {
      console.error(
        'Logout failed:',
        error
      )
    }
  }


  return (
    <div className="min-h-screen bg-gray-100">

      {/* ================= NAVBAR ================= */}

      <nav className="flex flex-wrap items-center justify-between gap-4 border-b bg-white px-5 py-4 shadow-sm md:px-8">

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-bold text-red-600"
        >
          ▶ VideoTube
        </Link>


        {/* Channel Search */}
        <form
          onSubmit={handleSearch}
          className="flex w-full max-w-md"
        >

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search channel..."
            className="min-w-0 flex-1 rounded-l-lg border border-gray-300 px-4 py-2 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
          />

          <button
            type="submit"
            disabled={!search.trim()}
            className="rounded-r-lg bg-red-600 px-5 py-2 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
          >
            Search
          </button>

        </form>


        {/* Navbar Navigation */}
        <div className="flex items-center gap-5">

          {/* Home */}
          <Link
            to="/"
            className="text-gray-700 hover:text-red-600"
          >
            Home
          </Link>


          {/* Logged in */}
          {user && (
            <>

              {/* Profile */}
              <Link
                to="/profile"
                className="text-gray-700 hover:text-red-600"
              >
                Profile
              </Link>


              {/* Upload Video */}
              <Link
                to="/upload"
                className="text-gray-700 hover:text-red-600"
              >
                Upload Video
              </Link>


              {/* Playlists */}
              <Link
                to="/playlists"
                className="text-gray-700 hover:text-red-600"
              >
                Playlists
              </Link>


              {/* Dashboard */}
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-red-600"
              >
                Dashboard
              </Link>

            </>
          )}


          {/* Logged out */}
          {!loading && !user && (
            <>

              <Link
                to="/login"
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Login
              </Link>


              <Link
                to="/register"
                className="rounded-lg border border-red-600 px-4 py-2 text-red-600 hover:bg-red-50"
              >
                Register
              </Link>

            </>
          )}


          {/* Logged in user */}
          {!loading && user && (
            <>

              <span className="font-medium text-gray-700">
                Hi, {user.username}
              </span>


              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-gray-800 px-4 py-2 text-white hover:bg-gray-900"
              >
                Logout
              </button>

            </>
          )}

        </div>

      </nav>


      {/* ================= MAIN CONTENT ================= */}

      <div className="flex">

        {/* ================= SIDEBAR ================= */}

        <aside className="hidden w-56 shrink-0 border-r bg-white p-4 md:block">

          <nav className="space-y-2">

            {/* Home */}
            <Link
              to="/"
              className="flex items-center gap-3 rounded-lg bg-red-50 px-4 py-3 font-medium text-red-600"
            >
              🏠
              <span>Home</span>
            </Link>


            {/* Subscriptions */}
            <Link
              to="/subscriptions"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-gray-100"
            >
              📺
              <span>Subscriptions</span>
            </Link>


            {/* Tweets */}
            <Link
              to="/tweets"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-gray-100"
            >
              📝
              <span>Tweets</span>
            </Link>


            {/* Liked Tweets */}
            <Link
              to="/liked-tweets"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-gray-100"
            >
              ❤️
              <span>Liked Tweets</span>
            </Link>


            {/* Liked Videos */}
            <Link
              to="/liked-videos"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-gray-100"
            >
              👍
              <span>Liked Videos</span>
            </Link>


            {/* Liked Comments */}
            <Link
              to="/liked-comments"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-gray-100"
            >
              💬
              <span>Liked Comments</span>
            </Link>


            {/* History */}
            <Link
              to="/history"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-gray-100"
            >
              🕐
              <span>History</span>
            </Link>

          </nav>

        </aside>


        {/* ================= PAGES ================= */}

        <main className="min-w-0 flex-1">

          <Routes>

            {/* Home */}
            <Route
              path="/"
              element={<Home />}
            />


            {/* Authentication */}
            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />


            {/* Video */}
            <Route
              path="/video/:videoId"
              element={<Video />}
            />

            <Route
              path="/video/:videoId/edit"
              element={<EditVideo />}
            />


            {/* User */}
            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/channel/:username"
              element={<Channel />}
            />


            {/* Upload */}
            <Route
              path="/upload"
              element={<Upload />}
            />


            {/* Likes */}
            <Route
              path="/liked-videos"
              element={<LikedVideos />}
            />

            <Route
              path="/liked-comments"
              element={<LikedComments />}
            />

            <Route
              path="/liked-tweets"
              element={<LikedTweets />}
            />


            {/* Subscriptions */}
            <Route
              path="/subscriptions"
              element={<Subscriptions />}
            />


            {/* History */}
            <Route
              path="/history"
              element={<History />}
            />


            {/* Tweets */}
            <Route
              path="/tweets"
              element={<Tweets />}
            />


            {/* Playlists */}
            <Route
              path="/playlists"
              element={<Playlists />}
            />

            <Route
              path="/playlist/:playlistId"
              element={<Playlist />}
            />


            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

          </Routes>

        </main>

      </div>

    </div>
  )
}


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  )
}


export default App