import { parseQuery, type LocationQuery } from 'vue-router'
import { demos } from './demos'

// The original site puts both the page and the composition after '#'.
export function legacyRoute(hash: string, outer: LocationQuery) {
  if (!hash.startsWith('#/')) return
  const [link, ...fragment] = hash.slice(1).split('#')
  const index = link.indexOf('?')
  const path = index < 0 ? link : link.slice(0, index)
  const target = path === '/' ? '/' : demos.find(d => d.path === path || d.path === path + '/')?.path
  if (!target) return
  return {
    path: target,
    query: { ...outer, ...parseQuery(index < 0 ? '' : link.slice(index + 1)) },
    hash: fragment.length ? '#' + fragment.join('#') : '',
    replace: true,
  }
}
