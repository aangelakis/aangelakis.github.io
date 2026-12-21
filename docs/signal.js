const player = document.querySelector('audio')
const button = document.querySelector('.play-greeting')
const timer = document.querySelector('output')
const cursors = document.querySelectorAll('.plot span')
let frame
function render() {
  const t = player.ended ? 0 : player.currentTime
  timer.value = t.toFixed(2) + ' s'
  for (const cursor of cursors) {
    cursor.style.left = (100 * t / player.duration || 0) + '%'
    cursor.hidden = !t
  }
  if (!player.paused) frame = requestAnimationFrame(render)
}
function update() {
  cancelAnimationFrame(frame)
  button.classList.toggle('playing', !player.paused)
  button.setAttribute('aria-label', (player.paused ? 'Play' : 'Stop') + ' Greek greeting')
  render()
}
button.onclick = async () => {
  if (player.paused) {
    try { await player.play() }
    catch { timer.textContent = 'Audio unavailable' }
  } else {
    player.pause()
    player.currentTime = 0
    update()
  }
}
player.onplay = player.onpause = player.onended = update
update()
