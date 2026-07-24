import api from './api'

export async function submit2048Score(payload) {
  const response = await api.post('/games/2048/scores/', payload)
  return response.data
}

export async function get2048Leaderboard() {
  const response = await api.get('/games/2048/leaderboard/')
  return response.data
}

export async function getMy2048Scores() {
  const response = await api.get('/games/2048/my-scores/')
  return response.data
}
