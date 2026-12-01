import { beforeEach, describe, expect, it, vi } from "vitest";

const cookie = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("next/headers", () => ({
  cookies: async () => cookie,
  headers: async () => new Headers({ "user-agent": "vitest" }),
}));
vi.mock("@/app/_lib/api/fetch-generated", () => ({
  listPublicPlans: vi.fn(),
  listLegalDocuments: vi.fn(),
  acceptLegalDocument: vi.fn(),
  createSignupIntent: vi.fn(),
  completeSignup: vi.fn(),
  getCommercialContext: vi.fn(),
}));
import {
  acceptLegalDocument,
  completeSignup,
  createSignupIntent,
  getCommercialContext,
  listLegalDocuments,
  listPublicPlans,
} from "@/app/_lib/api/fetch-generated";
import {
  beginSignup,
  finishSignup,
  loadCoachPlans,
  loadSignupLegalDocuments,
} from "@/app/auth/_actions";

const response = (status: number, data: unknown) =>
  ({ status, data, headers: new Headers() }) as never;
beforeEach(() => {
  vi.resetAllMocks();
});
describe("Signup server actions", () => {
  it("loads only coach public plans through generated client", async () => {
    vi.mocked(listPublicPlans).mockResolvedValue(response(200, []));
    expect(await loadCoachPlans()).toEqual({ success: true, plans: [] });
    expect(listPublicPlans).toHaveBeenCalledWith(
      { audience: "COACH" },
      { cache: "no-store" },
    );
  });
  it("handles plan API failures", async () => {
    vi.mocked(listPublicPlans).mockRejectedValue(new Error("offline"));
    expect(await loadCoachPlans()).toEqual({ success: false });
  });
  it("stores opaque intent in HttpOnly cookie and never returns it to JS", async () => {
    vi.mocked(createSignupIntent).mockResolvedValue(
      response(201, {
        token: "secret-token",
        expiresAt: "2026-10-07T12:00:00Z",
      }),
    );
    const result = await beginSignup({
      accountType: "COACH",
      planCode: "COACH",
    });
    expect(createSignupIntent).toHaveBeenCalledWith({
      accountType: "COACH",
      planCode: "COACH",
    });
    expect(cookie.set).toHaveBeenCalledWith(
      "trainvy-signup-intent",
      "secret-token",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" }),
    );
    expect(result).toEqual({ success: true });
    expect(JSON.stringify(result)).not.toContain("secret-token");
  });
  it("does not set cookie when intent is rejected", async () => {
    vi.mocked(createSignupIntent).mockResolvedValue(
      response(400, { code: "INVALID_SIGNUP_PLAN" }),
    );
    expect(
      await beginSignup({ accountType: "ATHLETE", planCode: "COACH" }),
    ).toEqual({ success: false });
    expect(cookie.set).not.toHaveBeenCalled();
  });
  it("existing login bypasses completion and discards stale intent", async () => {
    vi.mocked(getCommercialContext).mockResolvedValue(
      response(200, { accountSetupCompletedAt: "2026-01-01T00:00:00Z" }),
    );
    expect(await finishSignup()).toEqual({ success: true, destination: "/" });
    expect(completeSignup).not.toHaveBeenCalled();
    expect(cookie.delete).toHaveBeenCalledWith("trainvy-signup-intent");
  });
  it.each([
    ["ATHLETE", "/onboarding"],
    ["COACH", "/auth/welcome"],
  ])(
    "finishes %s with only the cookie token",
    async (accountType, destination) => {
      vi.mocked(getCommercialContext).mockResolvedValue(
        response(200, { accountSetupCompletedAt: null }),
      );
      cookie.get.mockReturnValue({ value: "opaque" });
      vi.mocked(completeSignup).mockResolvedValue(
        response(200, { accountType }),
      );
      expect(await finishSignup()).toEqual({ success: true, destination });
      expect(completeSignup).toHaveBeenCalledWith({ token: "opaque" });
    },
  );
  it("missing intent never silently initializes athlete", async () => {
    vi.mocked(getCommercialContext).mockResolvedValue(
      response(200, { accountSetupCompletedAt: null }),
    );
    expect(await finishSignup()).toEqual({
      success: false,
      code: "SIGNUP_INTENT_REQUIRED",
    });
    expect(completeSignup).not.toHaveBeenCalled();
  });
  it("expired intent produces structured retryable error", async () => {
    vi.mocked(getCommercialContext).mockResolvedValue(
      response(200, { accountSetupCompletedAt: null }),
    );
    cookie.get.mockReturnValue({ value: "opaque" });
    vi.mocked(completeSignup).mockResolvedValue(
      response(400, { code: "SIGNUP_INTENT_EXPIRED" }),
    );
    expect(await finishSignup()).toEqual({
      success: false,
      code: "SIGNUP_INTENT_EXPIRED",
    });
  });
  it("concurrent already initialized response is safe", async () => {
    vi.mocked(getCommercialContext).mockResolvedValue(
      response(200, { accountSetupCompletedAt: null }),
    );
    cookie.get.mockReturnValue({ value: "opaque" });
    vi.mocked(completeSignup).mockResolvedValue(
      response(409, { code: "ACCOUNT_ALREADY_INITIALIZED" }),
    );
    expect(await finishSignup()).toEqual({ success: true, destination: "/" });
  });
  it("requires an authenticated session", async () => {
    vi.mocked(getCommercialContext).mockResolvedValue(response(401, {}));
    expect(await finishSignup()).toEqual({
      success: false,
      code: "UNAUTHORIZED",
    });
    expect(completeSignup).not.toHaveBeenCalled();
  });
  it("loads core signup legal documents and coach declaration", async () => {
    vi.mocked(listLegalDocuments).mockResolvedValue(
      response(200, [
        {
          slug: "termos-de-uso",
          title: "Termos de Uso",
          category: "TERMS_OF_USE",
          version: "1.0.0",
          contentHash: "h1",
          contentMd: "# Termos",
          requiresClickwrap: true,
        },
        {
          slug: "politica-de-privacidade",
          title: "Privacidade",
          category: "PRIVACY_POLICY",
          version: "1.0.0",
          contentHash: "h2",
          contentMd: "# Privacidade",
          requiresClickwrap: true,
        },
        {
          slug: "declaracao-responsabilidade-cref",
          title: "CREF",
          category: "CREF_DECLARATION",
          version: "1.0.0",
          contentHash: "h3",
          contentMd: "# CREF",
          requiresClickwrap: true,
        },
      ]),
    );
    const loaded = await loadSignupLegalDocuments();
    expect(loaded).toEqual({
      success: true,
      coreDocuments: [
        expect.objectContaining({ slug: "termos-de-uso" }),
        expect.objectContaining({ slug: "politica-de-privacidade" }),
      ],
      coachDeclarationTerm: {
        version: "1.0.0",
        contentHash: "h3",
        contentMd: "# CREF",
      },
    });
  });
  it("stores pending legal acceptances and records them on finishSignup", async () => {
    const acceptances = [
      { slug: "termos-de-uso", version: "1.0.0", contentHash: "h1" },
      { slug: "politica-de-privacidade", version: "1.0.0", contentHash: "h2" },
    ];
    vi.mocked(createSignupIntent).mockResolvedValue(
      response(201, {
        token: "secret-token",
        expiresAt: "2026-10-07T12:00:00Z",
      }),
    );
    const begin = await beginSignup({
      accountType: "ATHLETE",
      planCode: "ATHLETE_FREE",
      legalAcceptances: acceptances,
    });
    expect(begin).toEqual({ success: true });
    expect(cookie.set).toHaveBeenCalledWith(
      "trainvy-legal-acceptances",
      JSON.stringify(acceptances),
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" }),
    );

    vi.mocked(getCommercialContext).mockResolvedValue(
      response(200, { accountSetupCompletedAt: null }),
    );
    cookie.get.mockImplementation((name: string) => {
      if (name === "trainvy-signup-intent") return { value: "opaque" };
      if (name === "trainvy-legal-acceptances") {
        return { value: JSON.stringify(acceptances) };
      }
      return undefined;
    });
    vi.mocked(completeSignup).mockResolvedValue(
      response(200, { accountType: "ATHLETE" }),
    );
    vi.mocked(acceptLegalDocument).mockResolvedValue(
      response(200, { success: true }),
    );

    const finished = await finishSignup();
    expect(finished).toEqual({ success: true, destination: "/onboarding" });
    expect(acceptLegalDocument).toHaveBeenCalledWith(
      "termos-de-uso",
      { accepted: true, version: "1.0.0", contentHash: "h1" },
      expect.any(Object),
    );
    expect(acceptLegalDocument).toHaveBeenCalledWith(
      "politica-de-privacidade",
      { accepted: true, version: "1.0.0", contentHash: "h2" },
      expect.any(Object),
    );
    expect(cookie.delete).toHaveBeenCalledWith("trainvy-legal-acceptances");
  });
});
