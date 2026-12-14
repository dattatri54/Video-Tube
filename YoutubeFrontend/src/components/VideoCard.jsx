import { Link } from 'react-router-dom'

function VideoCard({ video }) {
  return (
    <Link
      to={`/video/${video._id}`}
      className="group overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="aspect-video overflow-hidden bg-gray-200">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>

      <div className="p-4">
        <h2 className="line-clamp-2 font-semibold text-gray-900">
          {video.title}
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {video.owner?.username || 'VideoTube'}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          {video.views || 0} views
        </p>
      </div>
    </Link>
  )
}

export default VideoCard