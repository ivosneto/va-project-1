const io = require('socket.io-client')
const socket = io('http://localhost:3231')

socket.on('connect', ()=>{
  socket.emit('getBoardgamesFull', {})
})

socket.on('boardgamesFull', (payload)=>{
  console.log('designer (raw):', payload.games[0].designer)
  console.log('designer (json):', JSON.stringify(payload.games[0].designer))
  console.log('designer type:', typeof payload.games[0].designer)
  console.log('keys:', Object.keys(payload.games[0]))
  socket.disconnect()
})

socket.on('boardgamesFullError', (e)=>{ console.error(e); socket.disconnect() })
