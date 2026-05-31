const io = require('socket.io-client')
const socket = io('http://localhost:3231')

socket.on('connect', () => {
  console.log('connected to server')
  socket.emit('getBoardgames', {})
})

socket.on('boardgamesSummary', (payload) => {
  console.log('received boardgamesSummary keys:', Object.keys(payload))
  console.log('bins:', payload.bins)
  console.log('ratingByPlayers:', payload.ratingByPlayers)
  console.log('scatter sample:', payload.scatter.slice(0,5))
  socket.disconnect()
})

socket.on('boardgamesSummaryError', (err) => {
  console.error('error from server', err)
  socket.disconnect()
})

socket.on('connect_error', (err) => {
  console.error('connect_error', err)
})
