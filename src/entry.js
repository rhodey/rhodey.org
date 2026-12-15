import raw from 'choo/html/raw'
import html from 'choo/html'
import toHTML from 'marked'
import highlight from 'highlight.js'
import Component from 'choo/component'
import Header from './header.js'
import LIST from 'virtual:blog-list'

toHTML.setOptions({
  highlight: (code) => {
    return highlight.highlightAuto(code).value
  }
})

class BlogEntry extends Component {
  constructor(id, state, emit) {
    super(id)
    this.path = null
    this.markedup = null
  }

  update (path, markedup) {
    return path !== this.path ||
      markedup !== this.markedup
  }

  createElement(path, markedup) {
    this.path = path
    this.markedup = markedup

    if (!markedup) {
      return html`
        <div class="blogLoading row">
          <img class="col-xs-12" src="/assets/loading.gif"></img>
        </div>`
    }

    const markdown = markedup.split('\n').slice(9).join('\n')
    const metadata = LIST[path]

    return html`
      <div class="blogEntry">
        <h1>${metadata.title}</h1>
        <div class="blogEntryBanner">
          ${raw(toHTML(metadata.banner))}
        </div>
        <div class="blogEntryMarkdown">
          ${raw(toHTML(markdown))}
        </div>
      </div>`
  }
}

export default function entry(state, emit) {
  const path = state.params.path
  const markedup = state.fetch[path]

  let title = 'loading...'
  if (!LIST[path]) {
    emit('replaceState', '/404')
  } else if (!markedup) {
    emit('fetch', path)
    title = LIST[path].title
  } else {
    title = LIST[path].title
  }

  (state.title !== title) && emit('DOMTitleChange', title)

  return html`
    <div class="app">
      ${state.cache(Header, 'header').render()}
      <div class="blogEntryBox">
        ${state.cache(BlogEntry, 'entry' + path).render(path, markedup)}
      </div>
    </div>
  `
}
