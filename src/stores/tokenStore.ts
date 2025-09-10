import { makeAutoObservable } from 'mobx'

class TokenStore {
  token: string | null = null
  constructor() {
    makeAutoObservable(this)
  }
  setToken(t: string) {
    this.token = t
    localStorage.setItem('app_token', t)
  }
  clear() {
    this.token = null
    localStorage.removeItem('app_token')
  }
  loadFromStorage() {
    const t = localStorage.getItem('app_token')
    if (t) this.token = t
  }
}

export const tokenStore = new TokenStore()
