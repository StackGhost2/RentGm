import { Readable } from "node:stream";
import type { Express } from "express";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  configure: vi.fn(),
  uploadStream: vi.fn(),
  destroy: vi.fn(),
}));

vi.mock("cloudinary", () => ({
  v2: {
    config: mocks.configure,
    uploader: {
      upload_stream: mocks.uploadStream,
      destroy: mocks.destroy,
    },
  },
}));

import { uploadPropertyImageFiles } from "../src/modules/properties/propertyImages.service.js";

const makeFile = (name: string, contents: string): Express.Multer.File => ({
  fieldname: "images",
  originalname: name,
  encoding: "7bit",
  mimetype: "image/jpeg",
  size: contents.length,
  destination: "",
  filename: name,
  path: "",
  buffer: Buffer.from(contents),
  stream: Readable.from([]),
});

describe("property image upload service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "test-cloud");
    vi.stubEnv("CLOUDINARY_API_KEY", "test-key");
    vi.stubEnv("CLOUDINARY_API_SECRET", "test-secret");
    mocks.uploadStream.mockImplementation((options, callback) => ({
      end: (buffer: Buffer) => {
        const name = buffer.toString();
        if (name === "fail") {
          callback(new Error("Cloudinary upload failed."));
          return;
        }
        callback(null, {
          secure_url: `https://res.cloudinary.com/test-cloud/${name}.jpg`,
          public_id: `rentgm/properties/provider-1/${name}`,
        });
      },
    }));
    mocks.destroy.mockResolvedValue({ result: "ok" });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uploads images to a provider-scoped folder and returns secure URLs", async () => {
    const urls = await uploadPropertyImageFiles("provider-1", [
      makeFile("one.jpg", "first"),
      makeFile("two.jpg", "second"),
    ]);

    expect(urls).toEqual([
      "https://res.cloudinary.com/test-cloud/first.jpg",
      "https://res.cloudinary.com/test-cloud/second.jpg",
    ]);
    expect(mocks.configure).toHaveBeenCalledWith({
      cloud_name: "test-cloud",
      api_key: "test-key",
      api_secret: "test-secret",
      secure: true,
    });
    expect(mocks.uploadStream).toHaveBeenCalledTimes(2);
    expect(mocks.uploadStream).toHaveBeenCalledWith(
      expect.objectContaining({
        folder: "rentgm/properties/provider-1",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
      }),
      expect.any(Function),
    );
    expect(mocks.destroy).not.toHaveBeenCalled();
  });

  it("removes successful uploads when another image in the batch fails", async () => {
    await expect(uploadPropertyImageFiles("provider-1", [
      makeFile("one.jpg", "first"),
      makeFile("bad.jpg", "fail"),
    ])).rejects.toThrow("Cloudinary upload failed.");

    expect(mocks.destroy).toHaveBeenCalledWith(
      "rentgm/properties/provider-1/first",
      { resource_type: "image" },
    );
  });

  it("reports missing Cloudinary configuration without attempting an upload", async () => {
    vi.stubEnv("CLOUDINARY_API_SECRET", "");

    await expect(uploadPropertyImageFiles("provider-1", [makeFile("one.jpg", "first")]))
      .rejects.toThrow("Property image uploads are not configured.");

    expect(mocks.configure).not.toHaveBeenCalled();
    expect(mocks.uploadStream).not.toHaveBeenCalled();
  });
});
