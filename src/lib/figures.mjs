import { imageSize } from 'image-size'
import { readFileSync } from 'node:fs'

export function dimensions(src) {
  if (!/^\/(?:blog|assets)\/[\w./-]+$/.test(src) || src.includes('..')) {
    throw new Error('Use a local published image under /assets/ or /blog/ for ' + src)
  }
  const { width, height } = imageSize(readFileSync('public' + src))
  return { width, height }
}

function element(tagName, children, properties = {}) {
  return { type: 'element', tagName, properties, children }
}

// Consecutive Markdown images in one paragraph make a comparison plate.
export function figures() {
  return tree => {
    tree.children = tree.children.map(node => {
      if (node.tagName !== 'p') return node
      const images = node.children.filter(c => c.type !== 'text' || c.value.trim())
      if (!images.length || !images.every(c => c.tagName === 'img')) return node
      const plates = images.map(img => {
        const { title, src } = img.properties
        delete img.properties.title
        Object.assign(img.properties, { loading: 'lazy', decoding: 'async' })
        // Missing files are allowed while an article is a draft. Check published pages after build.
        if (typeof src === 'string' && /^\/(?:blog|assets)\//.test(src)) {
          try { Object.assign(img.properties, dimensions(src)) }
          catch (error) { if (error.code !== 'ENOENT') throw error }
        }
        const children = [img]
        if (title) children.push(element('figcaption', [{ type: 'text', value: title }]))
        return element('figure', children)
      })
      return element('div', plates, { className: images.length > 1 ? 'article-figures paired' : 'article-figures' })
    })
  }
}
