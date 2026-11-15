import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  updateMany: vi.fn(),
  findUniqueOrThrow: vi.fn(),
}));

vi.mock("../src/db/prisma.js", () => ({
  getPrismaClient: () => ({
    property: {
      updateMany: mocks.updateMany,
      findUniqueOrThrow: mocks.findUniqueOrThrow,
    },
  }),
}));

import { updateAdminPropertyStatus } from "../src/modules/properties/properties.service.js";

describe("admin property status transitions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("only approves listings in pending, rejected, or inactive states", async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 });
    mocks.findUniqueOrThrow.mockResolvedValue({ id: 21, status: "Active" });

    await updateAdminPropertyStatus(21, "Active");

    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 21, status: { in: ["Pending", "Rejected", "Inactive"] } },
      data: { status: "Active" },
    });
  });

  it("rejects a status change that no longer matches an allowed current state", async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 });

    await expect(updateAdminPropertyStatus(21, "Rejected"))
      .rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.findUniqueOrThrow).not.toHaveBeenCalled();
  });
});
