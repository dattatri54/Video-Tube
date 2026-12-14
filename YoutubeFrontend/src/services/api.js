const API_URL = 'http://localhost:8000/api/v1'

let isRefreshing = false

export const api = async (endpoint, options = {}) => {
  const makeRequest = () =>
    fetch(`${API_URL}${endpoint}`, {
      ...options,
      credentials: 'include',

      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { 'Content-Type': 'application/json' }),
        ...options.headers,
      },
    })

  let response = await makeRequest()

  // If access token expired, refresh it and retry
  if (
    response.status === 401 &&
    endpoint !== '/users/refresh-token'
  ) {
    if (!isRefreshing) {
      isRefreshing = true

      try {
        const refreshResponse = await fetch(
          `${API_URL}/users/refresh-token`,
          {
            method: 'POST',
            credentials: 'include',
          }
        )

        if (refreshResponse.ok) {
          response = await makeRequest()
        }
      } catch (error) {
        console.error(
          'Token refresh failed:',
          error
        )
      } finally {
        isRefreshing = false
      }
    }
  }

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.message || 'Something went wrong'
    )
  }

  return data
}