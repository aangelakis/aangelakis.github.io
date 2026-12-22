const player = document.querySelector('.instrument audio')
const playButton = document.querySelector('.play-greeting')
const timer = document.querySelector('output')
const cursors = document.querySelectorAll('.plot span')
const waveformLight = document.querySelector('.plot:first-of-type .plot-light')
const waveformDark = document.querySelector('.plot:first-of-type .plot-dark')
const spectrogramLight = document.querySelectorAll('.plot-light')[1]
const spectrogramDark = document.querySelectorAll('.plot-dark')[1]
const voices = document.querySelectorAll('.voice-picker button')
const modelLink = document.querySelector('.model-credit a')
let speaker = 'F'
let frame
let playRequest = 0

function render() {
  const t = player.ended ? 0 : player.currentTime
  timer.value = t.toFixed(2) + ' s'
  for (const cursor of cursors) {
    cursor.style.left = (100 * t / player.duration || 0) + '%'
    cursor.hidden = !t
  }
  if (!player.paused && !player.ended) frame = requestAnimationFrame(render)
}
function update() {
  cancelAnimationFrame(frame)
  const playing = !player.paused && !player.ended
  playButton.classList.toggle('playing', playing)
  playButton.setAttribute('aria-label', (playing ? 'Stop' : 'Play') + ' Greek greeting, voice ' + speaker)
  render()
}
function selectSpeaker(next) {
  if (next === speaker) return
  ++playRequest
  player.pause()
  speaker = next
  const path = next === 'F' ? '' : 'voices/' + next + '/'
  player.src = path + 'welcome.wav'
  waveformLight.src = path + 'amplitude.png'
  waveformDark.src = path + 'amplitude-dark.png'
  spectrogramLight.src = path + 'frequency.png'
  spectrogramDark.src = path + 'frequency-dark.png'
  player.load()
  for (const voice of voices) voice.setAttribute('aria-pressed', String(voice.dataset.voice === speaker))
  modelLink.textContent = 'STOMA-VoxCPM2-' + speaker + '-LoRA'
  modelLink.href = 'https://huggingface.co/aangelakis/' + modelLink.textContent
  update()
}
for (const voice of voices) voice.addEventListener('click', () => selectSpeaker(voice.dataset.voice))
playButton.onclick = async () => {
  const request = ++playRequest
  if (player.paused || player.ended) {
    try { await player.play() }
    catch {
      if (request === playRequest) timer.textContent = 'Audio unavailable'
    }
  } else {
    player.pause()
    player.currentTime = 0
    update()
  }
}
player.onplay = player.onpause = player.onended = player.onloadedmetadata = update
update()
