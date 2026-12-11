'use client'

import { useCallback, useSyncExternalStore } from 'react'

const LIST = Symbol('all saved slugs')
const serverList = () => null
const serverMembership = () => false

function createSavedStore(key) {
  let items = null
  let membership = new Set()
  let useMemory = false
  const subscriptions = new Map()

  function read() {
    try {
      const value = JSON.parse(window.localStorage.getItem(key) || '[]')
      return Array.isArray(value) ? [...new Set(value.filter(slug => typeof slug === 'string' && slug))] : []
    } catch {
      return items || []
    }
  }

  function update(next) {
    if (items && items.length === next.length && items.every((slug, i) => slug === next[i])) return
    const previous = membership
    items = next
    membership = new Set(next)
    const notify = slug => subscriptions.get(slug)?.forEach(listener => listener())
    notify(LIST)
    for (const slug of previous) if (!membership.has(slug)) notify(slug)
    for (const slug of membership) if (!previous.has(slug)) notify(slug)
  }

  function subscribe(slug, listener) {
    listenForStorageChanges()
    if (items === null) update(read())
    const listeners = subscriptions.get(slug) || new Set()
    listeners.add(listener)
    subscriptions.set(slug, listeners)
    return () => {
      listeners.delete(listener)
      if (!listeners.size) subscriptions.delete(slug)
    }
  }

  function toggle(slug) {
    const latest = useMemory ? items : read()
    const next = latest.includes(slug) ? latest.filter(item => item !== slug) : [...latest, slug]
    try {
      window.localStorage.setItem(key, JSON.stringify(next))
      useMemory = false
    } catch {
      // Storage can be disabled or full. Keep saves available for this visit.
      useMemory = true
    }
    update(next)
  }

  return {
    key,
    subscribe,
    toggle,
    reload: () => update(read()),
    list: () => items,
    has: slug => membership.has(slug)
  }
}

const stores = {
  exhibition: createSavedStore('saf:saved:exhibitions'),
  gallery: createSavedStore('saf:saved:galleries')
}
let listening = false
function listenForStorageChanges() {
  if (listening) return
  listening = true
  window.addEventListener('storage', event => {
    for (const store of Object.values(stores)) {
      if (event.key === null || event.key === store.key) store.reload()
    }
  })
}

export function useSavedItems(kind) {
  const store = stores[kind]
  const subscribe = useCallback(listener => store.subscribe(LIST, listener), [store])
  return useSyncExternalStore(subscribe, store.list, serverList)
}

export function useSavedItem(kind, slug) {
  const store = stores[kind]
  const subscribe = useCallback(listener => store.subscribe(slug, listener), [store, slug])
  const saved = useSyncExternalStore(subscribe, () => store.has(slug), serverMembership)
  return { saved, toggle: () => store.toggle(slug) }
}
