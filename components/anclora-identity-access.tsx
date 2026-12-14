"use client"

import { useCallback, useEffect, useState } from "react"
import { KeyRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ApiError, apiClient } from "@/lib/api/client"
import { beginAncloraIdentityLink, isAncloraIdentityEnabled } from "@/lib/auth/oauth"
import { useLanguage } from "@/lib/contexts/language-context"

type IdentityStatus = { enabled: boolean; registerUrl?: string | null }
type LinkState = { linked: boolean; link?: { emailAtLink?: string | null } | null }

/**
 * Lets a signed-in local user link (or unlink) their own Anclora Identity account. Linking is always explicit and made from
 * an authenticated local session; nothing is granted by e-mail match or automatically.
 */
export function AncloraIdentityAccess() {
  const { t } = useLanguage()
  const copy = t.identityAccess
  const [status, setStatus] = useState<IdentityStatus | null>(null)
  const [state, setState] = useState<LinkState | null>(null)
  const [busy, setBusy] = useState<"link" | "unlink" | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [s, l] = await Promise.all([
        apiClient.get<IdentityStatus>("/auth/anclora-identity/status"),
        apiClient.get<LinkState>("/auth/anclora-identity/link"),
      ])
      setStatus(s)
      setState(l)
    } catch {
      setStatus({ enabled: false })
    }
  }, [])

  useEffect(() => {
    if (isAncloraIdentityEnabled()) void load()
  }, [load])

  if (!isAncloraIdentityEnabled() || !status?.enabled || !state) return null

  const link = async () => {
    setBusy("link")
    setMessage(null)
    try {
      const token = apiClient.getToken()
      if (!token) throw new Error("no_session")
      await beginAncloraIdentityLink(token)
    } catch {
      setMessage(copy.error)
      setBusy(null)
    }
  }

  const unlink = async () => {
    if (!window.confirm(copy.unlinkConfirm)) return
    setBusy("unlink")
    setMessage(null)
    try {
      await apiClient.delete("/auth/anclora-identity/link")
      await load()
    } catch (error) {
      setMessage(error instanceof ApiError && error.status === 409 ? copy.unlinkBlocked : copy.error)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section
      aria-labelledby="identity-access-title"
      data-testid="identity-access"
      className="mt-2 rounded-[18px] border border-slate-200/80 bg-white/80 p-3 shadow-sm dark:border-slate-800/80 dark:bg-slate-950/45"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 id="identity-access-title" className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900 dark:text-white">
            <KeyRound className="h-3.5 w-3.5 text-orange-600 dark:text-orange-300" aria-hidden="true" />
            {copy.title}
          </h3>
          <p className="mt-0.5 text-[11px] leading-4 text-slate-600 dark:text-slate-400">{copy.description}</p>
        </div>
        <Badge variant="outline" className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px]" data-testid="identity-access-state">
          {state.linked ? copy.linked : copy.notLinked}
        </Badge>
      </div>
      {state.linked && state.link?.emailAtLink ? (
        <p className="mt-1.5 truncate text-[11px] text-slate-600 dark:text-slate-400">
          {copy.linkedAs} <span className="font-medium text-slate-800 dark:text-slate-200">{state.link.emailAtLink}</span>
        </p>
      ) : null}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {state.linked ? (
          <Button type="button" variant="outline" className="h-8 rounded-2xl px-3 text-xs" onClick={unlink} disabled={busy !== null} data-testid="identity-unlink">
            {busy === "unlink" ? copy.unlinking : copy.unlinkButton}
          </Button>
        ) : (
          <Button type="button" className="h-8 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 px-3 text-xs text-white hover:from-orange-600 hover:to-rose-600" onClick={link} disabled={busy !== null} data-testid="identity-link">
            {busy === "link" ? copy.linking : copy.linkButton}
          </Button>
        )}
      </div>
      {!state.linked ? (
        <p className="mt-1.5 text-[11px] leading-4 text-slate-600 dark:text-slate-400">
          {copy.linkHint}
          {status.registerUrl ? (
            <>
              {" "}
              {copy.noAccountYet}{" "}
              <a
                href={status.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-orange-700 underline underline-offset-2 hover:text-orange-800 dark:text-orange-300 dark:hover:text-orange-200"
              >
                {copy.createAccount}
              </a>
            </>
          ) : null}
        </p>
      ) : null}
      {message ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300">{message}</p>
      ) : null}
    </section>
  )
}
