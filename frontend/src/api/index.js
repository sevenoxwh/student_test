const API_BASE = 'http://localhost:3001/api'

async function get(path) {
  const res = await fetch(API_BASE + path)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

async function post(path, body) {
  const res = await fetch(API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export const authApi = {
  login: (id) => post('/auth/login', { id }),
  me: () => get('/auth/me')
}

export const workorderApi = {
  list: () => get('/workorders'),
  stats: () => get('/workorders/stats'),
  create: (data) => post('/workorders', data)
}

export const checkinApi = {
  list: () => get('/checkins'),
  stats: () => get('/checkins/stats')
}

export const leaveApi = {
  list: () => get('/leaves'),
  stats: () => get('/leaves/stats'),
  create: (data) => post('/leaves', data)
}

export const dormApi = {
  list: () => get('/dorms'),
  stats: () => get('/dorms/stats')
}

export const noticeApi = {
  list: () => get('/notices')
}
