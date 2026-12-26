// Three invented charts. Each candle is [open, high, low, close]; `shown` candles are visible
// before the visitor decides, and the rest play out afterwards.
const ROUNDS = [
  {
    scene:
      'Price has turned back from the same ceiling twice. The latest candle has just poked above it. What do you do?',
    level: { price: 70, label: 'Resistance' },
    shown: 15,
    candles: [
      [42, 47, 40, 46],
      [46, 53, 45, 52],
      [52, 58, 50, 57],
      [57, 66, 56, 64],
      [64, 70, 62, 66],
      [66, 68, 58, 59],
      [59, 61, 53, 55],
      [55, 60, 53, 59],
      [59, 66, 58, 65],
      [65, 70, 63, 67],
      [67, 69, 60, 61],
      [61, 63, 57, 59],
      [59, 64, 58, 63],
      [63, 68, 62, 67],
      [67, 77, 66, 71],
      [71, 73, 63, 64],
      [64, 66, 57, 58],
      [58, 60, 51, 52],
      [52, 55, 46, 48],
      [48, 51, 44, 46],
    ],
    choices: [
      {
        label: 'Buy the breakout',
        verdict: 'Too early',
        reason:
          'The long wick shows sellers pushed price back down from the high. This was a fake breakout, and buying the first poke left you trapped above it.',
      },
      {
        label: 'Wait for the next candle',
        verdict: 'Good decision',
        reason:
          'The long wick was a warning. Waiting for a candle to hold above the ceiling kept you out of a fake breakout.',
      },
      {
        label: 'Sell straight away',
        verdict: 'Right direction, thin evidence',
        reason:
          'Price did fall, but it was still above the ceiling when you sold. A close back below it would have given you a reason and a place for your stop.',
      },
    ],
  },
  {
    scene:
      'Price dipped below a floor that held twice, then closed back above it in the same candle. What do you do?',
    level: { price: 40, label: 'Support' },
    shown: 14,
    candles: [
      [68, 70, 61, 62],
      [62, 64, 54, 55],
      [55, 57, 46, 47],
      [47, 49, 40, 43],
      [43, 51, 42, 50],
      [50, 56, 48, 54],
      [54, 55, 47, 48],
      [48, 49, 40, 42],
      [42, 49, 41, 48],
      [48, 53, 46, 51],
      [51, 52, 45, 46],
      [46, 48, 42, 43],
      [43, 45, 40, 41],
      [41, 46, 30, 45],
      [45, 52, 43, 51],
      [51, 57, 49, 56],
      [56, 58, 52, 54],
      [54, 63, 53, 62],
      [62, 69, 60, 67],
    ],
    choices: [
      {
        label: 'Sell the breakdown',
        verdict: 'The breakdown had already failed',
        reason:
          'Price could not stay below the floor. The dip ran the stop-losses sitting there and then reversed, which traders call a liquidity sweep.',
      },
      {
        label: 'Buy, with a stop below the wick',
        verdict: 'Good decision',
        reason:
          'You saw the sweep and had a clear point where you would be wrong. The stop below the wick limits the loss if the floor gives way.',
        stop: 29,
      },
      {
        label: 'Wait for one more candle',
        verdict: 'Also a good decision',
        reason:
          'The next candle closed higher and confirmed the sweep. You would pay a little more to get in, in return for better evidence.',
      },
    ],
  },
  {
    scene:
      'Price broke the ceiling, came back to test it, and the ceiling held as a floor. What do you do?',
    level: { price: 55, label: 'Old resistance' },
    shown: 14,
    candles: [
      [36, 42, 35, 41],
      [41, 48, 40, 47],
      [47, 55, 46, 52],
      [52, 53, 45, 46],
      [46, 48, 42, 44],
      [44, 51, 43, 50],
      [50, 55, 49, 53],
      [53, 54, 47, 49],
      [49, 54, 48, 53],
      [53, 64, 52, 63],
      [63, 68, 61, 66],
      [66, 67, 59, 60],
      [60, 61, 55, 57],
      [57, 63, 55, 62],
      [62, 65, 59, 60],
      [60, 61, 53, 54],
      [54, 56, 48, 49],
      [49, 51, 43, 44],
      [44, 47, 41, 43],
    ],
    choices: [
      {
        label: 'Buy, with a stop below the level',
        verdict: 'Good decision, losing trade',
        reason:
          'You had a clear setup and a stop, and it still lost. That happens with every method. Your stop kept the loss small, so this one scores well.',
        stop: 51,
      },
      {
        label: 'Buy, with no stop',
        verdict: 'Good setup, no protection',
        reason:
          'The setup was sound, but nothing limited your loss when it failed. A stop below the level would have taken you out early.',
      },
      {
        label: 'Stay out',
        verdict: 'Fine, if you had a reason',
        reason:
          'You avoided a loss this time. The setup was a fair one though, so in a challenge we would ask you to explain what put you off.',
      },
    ],
  },
]

const $ = (id) => document.getElementById(id)
const chart = $('chart')
const calm = matchMedia('(prefers-reduced-motion: reduce)')

let round = 0
let visible = ROUNDS[0].shown
let stop = null
let timer = 0

function draw() {
  const { candles, level, shown } = ROUNDS[round]
  const width = chart.clientWidth
  const height = chart.clientHeight
  const prices = candles.flat()
  const low = Math.min(...prices) - 3
  const high = Math.max(...prices) + 3
  const step = width / candles.length
  const body = step * 0.64
  const x = (i) => step * (i + 0.5)
  const y = (price) => height - ((price - low) / (high - low)) * height

  const line = (price, name, label, below) =>
    `<line class="${name}" x1="0" x2="${width}" y1="${y(price)}" y2="${y(price)}"/>` +
    `<text class="halo" x="0" y="${y(price) + (below ? 17 : -7)}">${label}</text>`

  let svg = ''
  if (visible < candles.length) {
    const left = step * visible
    svg += `<rect class="hidden-part" x="${left}" y="0" width="${width - left}" height="${height}"/>`
  }
  if (visible === shown) {
    const middle = step * ((shown + candles.length) / 2)
    svg += `<text x="${middle}" y="${height / 2}" text-anchor="middle" class="unknown">?</text>`
  }
  candles.slice(0, visible).forEach(([open, top, bottom, close], i) => {
    const side = close >= open ? 'up' : 'down'
    const upper = y(Math.max(open, close))
    const tall = Math.max(2, Math.abs(y(open) - y(close)))
    svg +=
      `<line class="wick ${side}" x1="${x(i)}" x2="${x(i)}" y1="${y(top)}" y2="${y(bottom)}"/>` +
      `<rect class="${side}" x="${x(i) - body / 2}" y="${upper}" width="${body}" height="${tall}"/>`
  })
  svg += line(level.price, 'level', level.label, false)
  if (stop) svg += line(stop, 'stop', 'Your stop', level.price - stop < 8)
  chart.setAttribute('viewBox', `0 0 ${width} ${height}`)
  chart.innerHTML = svg
}

function decide(choice) {
  const { candles } = ROUNDS[round]
  stop = choice.stop ?? null
  $('choices').hidden = true
  $('scene').textContent =
    `You chose: ${choice.label.toLowerCase()}. Playing the rest of the chart.`

  const finish = () => {
    clearInterval(timer)
    $('scene').hidden = true
    $('verdict').textContent = choice.verdict
    $('reason').textContent = choice.reason
    $('again').textContent = round === ROUNDS.length - 1 ? 'Start again' : 'Next chart'
    $('result').hidden = false
    $('result').focus({ preventScroll: true })
  }

  if (calm.matches) {
    visible = candles.length
    draw()
    finish()
    return
  }
  draw()
  timer = setInterval(() => {
    visible += 1
    draw()
    if (visible >= candles.length) finish()
  }, 380)
}

function start(index) {
  round = index
  const { scene, shown, choices } = ROUNDS[round]
  visible = shown
  stop = null
  $('round').textContent = `${round + 1} of ${ROUNDS.length}`
  $('scene').textContent = scene
  $('scene').hidden = false
  $('result').hidden = true
  $('choices').hidden = false
  $('choices').replaceChildren(
    ...choices.map((choice) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = choice.label
      button.addEventListener('click', () => decide(choice))
      return button
    }),
  )
  draw()
}

$('again').addEventListener('click', () => {
  start((round + 1) % ROUNDS.length)
  $('choices').firstChild.focus({ preventScroll: true })
})
new ResizeObserver(draw).observe(chart)
start(0)
