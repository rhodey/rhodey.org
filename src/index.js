import choo from 'choo'
import LIST from 'virtual:blog-list'
import home from './home.js'
import entry from './entry.js'
import privacy from './privacy.js'
import notFound from './404.js'

const app = choo()

function store(state, emitter) {
  state.fetch = {}
  state.fetching = false
  state.counter = 0

  emitter.on('fetch', (key) => {
    if (state.fetching || state.fetch[key]) { return }
    state.fetching = true
    const url = (LIST[key] && LIST[key].fname) || `/assets/md/${key}.md`
    fetch(`${url}?${Date.now()}`)
      .then((res) => res.text())
      .then((txt) => {
        state.fetch[key] = txt
        state.fetching = false
        emitter.emit('render')
      }).catch(console.error)
  })

  emitter.on('DOMContentLoaded', () => {
    setInterval(() => emitter.emit('animate'), 800)

    emitter.on('animate', () => {
      state.counter -= 1
      emitter.emit('render')
    })
  })
}

app.use(store)
if (import.meta.env.DEV) {
  const { default: devtools } = await import('choo-devtools')
  app.use(devtools())
}

app.route('/', home)
app.route('/blog/:path', entry)
app.route('/privacy', privacy)
app.route('/*', notFound)

app.route('/blog/ai-ching-rejected-by-apple', (state, emit) => {
  emit('replaceState', '/blog/introducing-the-ai-ching')
  return entry(state, emit)
})

export default app.mount('.app')
