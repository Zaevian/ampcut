export function currentPath() {
  return `${window.location.pathname}${window.location.search}`
}

export function go(path: string) {
  if (currentPath() === path) {
    window.dispatchEvent(new PopStateEvent('popstate'))
    return
  }
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function viewFromPath(pathname: string) {
  if (pathname.startsWith('/book')) return 'book' as const
  if (pathname.startsWith('/ask')) return 'ask' as const
  if (pathname.startsWith('/staging')) return 'staging' as const
  return 'home' as const
}

export type AppView = ReturnType<typeof viewFromPath>
