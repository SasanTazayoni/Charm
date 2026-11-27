import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { prepareImageForUpload } from "./prepareImageForUpload";
import { MAX_IMAGE_DIMENSION, MAX_UPLOAD_BYTES } from "@/constants/upload";

type FakeCanvas = {
  width: number;
  height: number;
  getContext: ReturnType<typeof vi.fn>;
  toBlob: ReturnType<typeof vi.fn>;
};

const context = { fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() };
let canvas: FakeCanvas;
let encodedSizes: number[];
const bitmapClose = vi.fn();

const stubBitmap = (width: number, height: number) =>
  vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue({ width, height, close: bitmapClose }));

const photo = (name: string, size: number, type = "image/png") =>
  new File([new Uint8Array(size)], name, { type });

describe("prepareImageForUpload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    encodedSizes = [1024];
    canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(context),
      toBlob: vi.fn((callback: (blob: Blob | null) => void, type: string) => {
        callback(new Blob([new Uint8Array(encodedSizes.shift() ?? 1024)], { type }));
      }),
    };
    const createElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag: string) =>
      tag === "canvas" ? (canvas as unknown as HTMLCanvasElement) : createElement(tag),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns a small photo untouched", async () => {
    stubBitmap(1200, 800);
    const file = photo("small.png", 1000);
    expect(await prepareImageForUpload(file)).toBe(file);
    expect(canvas.toBlob).not.toHaveBeenCalled();
    expect(bitmapClose).toHaveBeenCalled();
  });

  it("shrinks a large photo so its longest side fits and converts it to JPEG", async () => {
    stubBitmap(6000, 4000);
    const result = await prepareImageForUpload(photo("IMG_0001.png", 1000));

    expect(canvas.width).toBe(MAX_IMAGE_DIMENSION);
    expect(canvas.height).toBe(Math.round(4000 * (MAX_IMAGE_DIMENSION / 6000)));
    expect(result.name).toBe("IMG_0001.jpg");
    expect(result.type).toBe("image/jpeg");
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.85);
  });

  it("adds a .jpg extension to a shrunk photo whose name had none", async () => {
    stubBitmap(6000, 4000);
    const result = await prepareImageForUpload(photo("IMG_0001", 1000));
    expect(result.name).toBe("IMG_0001.jpg");
  });

  it("keeps the shape of portrait photos", async () => {
    stubBitmap(3000, 6000);
    await prepareImageForUpload(photo("portrait.jpg", 1000, "image/jpeg"));
    expect(canvas.width).toBe(MAX_IMAGE_DIMENSION / 2);
    expect(canvas.height).toBe(MAX_IMAGE_DIMENSION);
  });

  it("re-encodes a photo that is small in pixels but too big in bytes", async () => {
    stubBitmap(2000, 1500);
    const result = await prepareImageForUpload(photo("heavy.png", MAX_UPLOAD_BYTES + 1));
    expect(canvas.width).toBe(2000);
    expect(result.size).toBeLessThanOrEqual(MAX_UPLOAD_BYTES);
  });

  it("tries a lower quality when the first attempt is still too big", async () => {
    stubBitmap(6000, 4000);
    encodedSizes = [MAX_UPLOAD_BYTES + 1, 2048];
    const result = await prepareImageForUpload(photo("detailed.png", 1000));
    expect(canvas.toBlob).toHaveBeenNthCalledWith(2, expect.any(Function), "image/jpeg", 0.7);
    expect(result.size).toBe(2048);
  });

  it("returns the original when no attempt gets under the limit", async () => {
    stubBitmap(6000, 4000);
    encodedSizes = [MAX_UPLOAD_BYTES + 1, MAX_UPLOAD_BYTES + 1];
    const file = photo("huge.png", 1000);
    expect(await prepareImageForUpload(file)).toBe(file);
  });

  it("returns the original when the browser cannot decode the file", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new DOMException("unsupported")));
    const file = photo("photo.heic", 1000, "image/heic");
    expect(await prepareImageForUpload(file)).toBe(file);
  });

  it("returns the original when a canvas cannot be used", async () => {
    stubBitmap(6000, 4000);
    canvas.getContext.mockReturnValue(null);
    const file = photo("big.png", 1000);
    expect(await prepareImageForUpload(file)).toBe(file);
    expect(bitmapClose).toHaveBeenCalled();
  });
});
