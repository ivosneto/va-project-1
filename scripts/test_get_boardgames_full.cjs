const io = require('socket.io-client')
const socket = io('http://localhost:3231')

socket.on('connect', ()=>{
  console.log('connected')
  socket.emit('getBoardgamesFull', {})
})
socket.on('boardgamesFull', (payload) => {
  console.log('received boardgamesFull. games:', payload.games.length)
  console.log(payload.games[0])
  socket.disconnect()
})
socket.on('boardgamesFullError', (e) => { console.error('error', e); socket.disconnect() })
