import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

function SubscribeButton({ channelId }) {
  const { user } = useAuth()

  const [subscribed, setSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')

  // Check whether current user is subscribed
  useEffect(() => {
    const checkSubscription = async () => {
      if (!user?._id || !channelId) {
        setChecking(false)
        return
      }

      try {
        setChecking(true)
        setError('')

        const response = await api(
          `/subscriptions/u/${channelId}`
        )

        const subscribers = response.data || []

        const alreadySubscribed = subscribers.some(
          (item) =>
            String(item.subscriber?._id) ===
            String(user._id)
        )

        setSubscribed(alreadySubscribed)
      } catch (error) {
        console.error(
          'Failed to check subscription:',
          error
        )
      } finally {
        setChecking(false)
      }
    }

    checkSubscription()
  }, [user?._id, channelId])

  // Subscribe / Unsubscribe
  const handleSubscribe = async () => {
    try {
      setLoading(true)
      setError('')

      await api(`/subscriptions/c/${channelId}`, {
        method: 'POST',
      })

      setSubscribed((previous) => !previous)
    } catch (error) {
      console.error(
        'Failed to subscribe:',
        error
      )

      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return null
  }

  return (
    <div>

      <button
        type="button"
        onClick={handleSubscribe}
        disabled={loading || checking}
        className={`rounded-full px-5 py-2 text-sm font-medium ${
          subscribed
            ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            : 'bg-red-600 text-white hover:bg-red-700'
        } disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {checking
          ? 'Checking...'
          : loading
            ? 'Loading...'
            : subscribed
              ? 'Subscribed'
              : 'Subscribe'}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}

    </div>
  )
}

export default SubscribeButton