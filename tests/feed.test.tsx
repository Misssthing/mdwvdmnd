import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/lib/nominations", () => ({
  fetchApprovedNominations: vi.fn().mockResolvedValue({
    items: [
      {
        id: "123",
        colleague_name: "Feed Test",
        company_name: "ACME",
        company_public: true,
        department: "Support",
        month: "2025-01",
        title: "Helper",
        story: "Een kort verhaal om de feed te testen.",
        photo_url: "/placeholders/nominee-1.svg",
        submitter_name: "Tester",
        submitter_public: true,
        submitter_email: "t@example.com",
        status: "approved",
        reject_reason: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ip_hash: null,
        reports_count: 0,
        moderation_notes: null,
        is_deleted: false,
        signed_photo: "/placeholders/nominee-1.svg",
        slug: "123-feed-test",
      },
    ],
    total: 1,
  }),
}));

import Feed from "@/app/feed/page";

describe("Feed page", () => {
  it("renders feed and nomination cards", async () => {
    const ui = await Feed({ searchParams: {} });
    render(ui);
    expect(screen.getByText(/Publieke feed/i)).toBeInTheDocument();
    expect(screen.getByText(/Feed Test/i)).toBeInTheDocument();
  });
});
