import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import esTranslations from "@/lib/translations/es.json"

const get = jest.fn()
const del = jest.fn()
const beginLink = jest.fn()
let enabled = true

jest.mock("@/lib/api/client", () => ({
  ApiError: class ApiError extends Error { status = 0 },
  apiClient: { get: (...a: unknown[]) => get(...a), delete: (...a: unknown[]) => del(...a), getToken: () => "token" },
}))
jest.mock("@/lib/auth/oauth", () => ({
  isAncloraIdentityEnabled: () => enabled,
  beginAncloraIdentityLink: (...a: unknown[]) => beginLink(...a),
}))
jest.mock("@/lib/contexts/language-context", () => ({ useLanguage: () => ({ t: esTranslations }) }))

import { AncloraIdentityAccess } from "@/components/anclora-identity-access"

const respond = (status: object, link: object) =>
  get.mockImplementation(async (path: string) => (path.endsWith("/status") ? status : link))

describe("AncloraIdentityAccess", () => {
  beforeEach(() => { get.mockReset(); del.mockReset(); beginLink.mockReset(); enabled = true })

  it("renders nothing when Identity is not enabled", async () => {
    enabled = false
    const { container } = render(<AncloraIdentityAccess />)
    expect(container).toBeEmptyDOMElement()
    expect(get).not.toHaveBeenCalled()
  })

  it("offers an explicit link and the account-creation link when not linked", async () => {
    respond({ enabled: true, registerUrl: "https://identity.example/register/anclora-impulso" }, { linked: false, link: null })
    render(<AncloraIdentityAccess />)
    await userEvent.click(await screen.findByTestId("identity-link"))
    expect(beginLink).toHaveBeenCalledWith("token")
    expect(screen.getByRole("link", { name: esTranslations.identityAccess.createAccount })).toHaveAttribute("href", "https://identity.example/register/anclora-impulso")
  })

  it("shows the linked account and lets the user unlink it", async () => {
    respond({ enabled: true }, { linked: true, link: { emailAtLink: "me@example.test" } })
    window.confirm = jest.fn(() => true)
    del.mockResolvedValue({})
    render(<AncloraIdentityAccess />)
    expect(await screen.findByText("me@example.test")).toBeInTheDocument()
    await userEvent.click(screen.getByTestId("identity-unlink"))
    await waitFor(() => expect(del).toHaveBeenCalledWith("/auth/anclora-identity/link"))
  })
})
