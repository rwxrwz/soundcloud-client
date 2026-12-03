import { useState, useEffect } from 'react'
import logo from '../assets/logo.png'
import { useProfile, useSettings, ACCENT_COLORS, resolveAccentHex } from '../store'
import { sc } from '../services/soundcloud'
import { useT } from '../i18n'
import type { RemoteConfigView, RemoteStatusView, RemoteListRequest, RemoteListItem, MiniAppStatusView } from '../services/remoteTypes'

declare global {
  interface Window {
    electronAPI?: {
      auth: () => Promise<{ clientId: string; oauthToken: string }>
      getClientId: () => Promise<string>
      openMiniPlayer: () => Promise<void>
      setMiniOpaque: (enabled: boolean) => Promise<void>
      closeMiniPlayer: () => Promise<void>
      toggleDevTools: () => Promise<void>
      showMainWindow: () => Promise<void>
      getPlayerState: () => Promise<unknown>
      sendPlayerState: (state: unknown) => void
      onPlayerState: (cb: (state: unknown) => void) => (() => void)
      playerControl: (action: { type: string; payload?: unknown }) => void
      onPlayerCommand: (cb: (action: { type: string; payload?: unknown }) => void) => (() => void)
      bridgeSendState: (state: unknown) => void
      bridgeSendProgress: (position: number, playing: boolean) => void
      bridgeHasClients: () => Promise<boolean>
      bridgeSendAudio: (level: number, bass: number) => void
      bridgeSendSpectrum: (bars: number[]) => void
      onBridgeCommand: (cb: (cmd: { action: string; value?: number | boolean | string }) => void) => (() => void)
      remoteGetConfig: () => Promise<RemoteConfigView | null>
      remoteSetConfig: (patch: { enabled?: boolean; token?: string }) => Promise<boolean>
      remoteApprove: (id: number) => Promise<boolean>
      remoteRevoke: (id: number) => Promise<boolean>
      onRemoteStatus: (cb: (s: RemoteStatusView) => void) => (() => void)
      onRemotePair: (cb: (u: { id: number; name: string }) => void) => (() => void)
      onRemoteLyricsRequest: (cb: (q: { id: number; trackId: number }) => void) => (() => void)
      remoteLyricsReply: (r: { id: number; synced: { time: number; text: string }[] | null; plain: string | null; ai?: boolean }) => void
      miniAppStatus: () => Promise<MiniAppStatusView | null>
      onMiniAppStatus: (cb: (s: MiniAppStatusView) => void) => (() => void)
      onMiniAppProgress: (cb: (p: { done: number; total: number }) => void) => (() => void)
      onRemoteCommand: (cb: (cmd: { action: string; value?: number | boolean | string }) => void) => (() => void)
      onRemoteListRequest: (cb: (q: RemoteListRequest) => void) => (() => void)
      remoteListReply: (r: { id: number; items: RemoteListItem[]; total: number; title?: string }) => void
      scWrite: (method: string, url: string, body: unknown, oauthToken: string) => Promise<unknown>
      windowMinimize: () => Promise<void>
      windowMaximize: () => Promise<void>
      windowClose: () => Promise<void>
      setCloseToTray: (enabled: boolean) => Promise<void>
      setDiscordRpc: (enabled: boolean) => Promise<void>
      setLoginItem: (enabled: boolean) => Promise<void>
      getLoginItem: () => Promise<boolean>
      setDatadomeBypass: (enabled: boolean) => Promise<void>
      setWindowTransparent: (enabled: boolean) => Promise<void>
      getWindowTransparent: () => Promise<boolean>
      restartApp: () => Promise<void>
      secureSetToken: (token: string) => Promise<boolean>
      secureGetToken: () => Promise<string>
      /** Переполучает токен из живой веб-сессии. '' - не вышло. */
      scRenewToken?: () => Promise<string>
      getAppVersion: () => Promise<string>
      getReleases: (force?: boolean) => Promise<Array<{ tag: string; name: string; body: string; date: string; url: string; prerelease: boolean }>>
      wallpapersDir: () => Promise<string>
      openWallpapers: () => Promise<void>
      listWallpapers: () => Promise<{ name: string; path: string }[]>
      openDownloads: () => Promise<string>
      dlOpen: (mode: 'folder' | 'dialog', filename: string, exts: string[]) => Promise<{ id: number; dest: string } | null>
      dlFill: (id: number, url: string, kind: 'progressive' | 'hls') => Promise<void>
      dlWrite: (id: number, bytes: Uint8Array) => Promise<void>
      dlClose: (id: number, ok: boolean) => Promise<string | null>
      /* AI lyrics. No getter for the key on purpose - it is written into the
         keychain and used only in the main process. */
      geniusSetToken?: (token: string) => Promise<boolean>
      geniusHasToken?: () => Promise<boolean>
      geniusReady?: () => Promise<boolean>
      geniusLibrary?: (names: string[]) => Promise<void>
      geniusClearance?: () => Promise<boolean>
      geniusFind?: (req: { title: string; artists: string[]; raw?: string }) => Promise<string | null>
      geniusByUrl?: (req: { trackId: number; url: string }) => Promise<{ ok: true; html: string; url: string; cached: boolean } | { ok: false; reason: string; retryAt?: number }>
      geniusPage?: (req: { trackId: number; title: string; artists: string[]; raw?: string }) => Promise<{ ok: true; html: string; url: string; cached: boolean } | { ok: false; reason: string; shared?: boolean; retryAt?: number }>
      aiSetKey?: (key: string) => Promise<boolean>
      aiHasKey?: () => Promise<boolean>
      aiClearKey?: () => Promise<boolean>
      lyricsForgetTrack?: (trackId: number) => Promise<number>
      lyricsCachedIds?: () => Promise<number[]>
      lyricsCacheStat?: () => Promise<{ files: number; bytes: number }>
      lyricsCacheOpen?: () => Promise<boolean>
      lyricsCacheClear?: () => Promise<number>
      alignReady?: () => Promise<boolean>
      alignFetch?: () => Promise<boolean>
      alignInfo?: () => Promise<{ have: boolean; bytes: number; total: number; dir: string }>
      alignCancel?: () => Promise<void>
      alignRemove?: () => Promise<boolean>
      alignOpenDir?: () => Promise<void>
      alignRun?: (req: { trackId: number; pcm: Float32Array; lyrics: string[]; title?: string }) => Promise<{ lines: { time: number; text: string }[]; support: number; seconds: number }>
      onAlignProgress?: (cb: (p: { done: number; total: number }) => void) => () => void
      aiCached?: (trackId: number, model: string) => Promise<{ lines: { time: number; text: string }[]; plain: string; model: string; at: number; note?: string; fit?: number } | null>
      aiTranscribe?: (req: { trackId: number; title: string; artist: string; durationSec: number; url: string; kind: 'progressive' | 'hls'; model?: string; force?: boolean; wav?: Uint8Array | null; wavMime?: string; lyrics?: string[] | null }) => Promise<{ lines: { time: number; text: string }[]; plain: string; model: string; at: number; note?: string; fit?: number }>
    }
  }
}

export function Login() {
  const { setAuth } = useProfile()
  const { accent, customAccent, theme } = useSettings()
  const t = useT()
  // No artwork on the login screen, so 'artwork' resolves against a neutral seed.
  const accentHex = accent === 'artwork' ? ACCENT_COLORS.slate : resolveAccentHex(accent, customAccent, [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState('')

  // Apply accent var on login screen too
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent', accentHex)
    const h = accentHex.replace('#', '')
    const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16)
    root.style.setProperty('--accent-rgb', `${r},${g},${b}`)
    root.dataset.theme = theme
  }, [accentHex, theme])

  const handleLogin = async () => {
    setLoading(true); setError('')
    try {
      setStep(t('openingSC'))
      const result = await window.electronAPI!.auth()
      setStep(t('loadingProfile'))
      sc.setCredentials(result.clientId, result.oauthToken)
      const user = await Promise.race([
        sc.getMe(),
        new Promise<never>((_, r) => setTimeout(() => r(new Error('Timeout')), 10000))
      ])
      await window.electronAPI?.secureSetToken?.(result.oauthToken)
      setAuth(result.clientId, result.oauthToken, user)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      if (!msg.includes('закрыто')) setError(msg)
    } finally { setLoading(false); setStep('') }
  }

  return (
    <div className="h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: '#080808' }}>

      {/* Animated background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full blur-3xl opacity-20 animate-pulse"
          style={{ background: accentHex }} />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full blur-3xl opacity-10 animate-pulse"
          style={{ background: accentHex, animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-5"
          style={{ background: accentHex }} />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-7 fade-up">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-2xl"
            style={{ boxShadow: `0 0 60px rgba(var(--accent-rgb), 0.4)` }}>
            <img src={logo} alt="SoundCloud" className="w-full h-full object-cover" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white">SoundCloud</h1>
            <p className="text-white/40 mt-1 text-sm">{t('tagline')}</p>
          </div>
        </div>

        {/* Card */}
        <div className="w-80 rounded-2xl p-6 shadow-2xl"
          style={{
            background: 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
          <h2 className="text-lg font-semibold text-white mb-1">{t('signIn')}</h2>
          <p className="text-sm text-white/40 mb-6">
            {loading && step ? step : t('signInHint')}
          </p>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="icon-btn w-full py-3 px-4 rounded-xl text-white font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.97] flex items-center justify-center gap-2 disabled:opacity-50"
            style={{
              background: loading ? `${accentHex}99` : accentHex,
              boxShadow: `0 4px 24px rgba(var(--accent-rgb), 0.35)`
            }}
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span className="text-sm">{step || t('connecting')}</span></>
            ) : (
              <><img src={logo} alt="" className="w-5 h-5 object-contain rounded" />
              {t('signInWithSC')}</>
            )}
          </button>

          {error && <p className="mt-3 text-xs text-red-400 text-center">{error}</p>}
        </div>
      </div>
    </div>
  )
}
