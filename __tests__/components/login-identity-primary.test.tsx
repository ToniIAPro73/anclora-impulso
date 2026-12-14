import { render, screen, waitFor } from "@testing-library/react"
import esTranslations from "@/lib/translations/es.json"

const identityStatus = jest.fn()

jest.mock("next/navigation", () => ({ useRouter: () => ({ replace: jest.fn() }) }))
jest.mock("@/lib/api/auth", () => ({ authApi: { login: jest.fn(), identityStatus: (...a: unknown[]) => identityStatus(...a) } }))
jest.mock("@/lib/auth/oauth", () => ({
  isAncloraIdentityEnabled: () => true,
  isGoogleAuthEnabled: () => false,
  isGithubAuthEnabled: () => false,
  signInWithAncloraIdentity: jest.fn(),
  signInWithGoogle: jest.fn(),
  signInWithGithub: jest.fn(),
  warmUpBackend: jest.fn(),
}))
jest.mock("@/lib/contexts/language-context", () => ({ useLanguage: () => ({ t: esTranslations }) }))
jest.mock("@/components/brand-logo", () => ({ BrandLogo: () => null }))

import { LoginPageContent } from "@/components/login-page-content"

describe("Login with Anclora Identity as the primary method", () => {
  beforeEach(() => identityStatus.mockReset())

  it("always offers Identity first and the local password form as an alternative when the server allows it", async () => {
    identityStatus.mockResolvedValue({ enabled: true, allowLegacyAuth: true })
    render(<LoginPageContent />)
    expect(screen.getByRole("button", { name: new RegExp(esTranslations.auth.identityContinue) })).toBeInTheDocument()
    expect(await screen.findByTestId("local-login")).toBeInTheDocument()
    expect(screen.getByLabelText(new RegExp(esTranslations.auth.password))).toBeInTheDocument()
  })

  it("shows only Identity when the server disables the local password", async () => {
    identityStatus.mockResolvedValue({ enabled: true, allowLegacyAuth: false })
    render(<LoginPageContent />)
    await waitFor(() => expect(identityStatus).toHaveBeenCalled())
    expect(screen.queryByTestId("local-login")).not.toBeInTheDocument()
  })

  it("fails closed (Identity only) if the status cannot be read", async () => {
    identityStatus.mockRejectedValue(new Error("down"))
    render(<LoginPageContent />)
    await waitFor(() => expect(identityStatus).toHaveBeenCalled())
    expect(screen.queryByTestId("local-login")).not.toBeInTheDocument()
  })
})
