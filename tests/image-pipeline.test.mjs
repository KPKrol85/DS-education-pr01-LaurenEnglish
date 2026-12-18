import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import sharp from "sharp";

import { runImagePipeline } from "../scripts/optimize-images.mjs";

const asset = (key, extension = "jpg") => ({
  fallbackPath: `/assets/img/${key}.${extension}`,
  height: 3,
  key,
  sourcePath: `/assets/image-sources/${key}.${extension}`,
  width: 4,
});
const diskPath = (root, publicPath) => join(root, `.${publicPath}`);
const put = async (root, publicPath, data) => {
  const path = diskPath(root, publicPath);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
  return path;
};

test("canonical preflight, generation, and read-only parity contract", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "lauren-images-"));
  t.after(() => rm(root, { force: true, recursive: true }));
  const canonical = await sharp({
    create: { background: "#496b83", channels: 3, height: 3, width: 4 },
  })
    .jpeg()
    .toBuffer();
  const valid = asset("valid");
  const missing = asset("missing");
  await put(root, valid.sourcePath, canonical);
  const protectedOutput = await put(root, valid.fallbackPath, "unchanged");
  const before = await stat(protectedOutput);

  await assert.rejects(
    runImagePipeline({ assets: [valid, missing], root }),
    /Image source preflight failed:[\s\S]*\/assets\/image-sources\/missing\.jpg/u,
  );
  assert.equal((await readFile(protectedOutput, "utf8")), "unchanged");
  assert.equal((await stat(protectedOutput)).mtimeMs, before.mtimeMs);

  await runImagePipeline({ assets: [valid], log: () => {}, root });
  const outputPaths = [
    valid.fallbackPath,
    "/assets/img/valid.avif",
    "/assets/img/valid.webp",
  ];
  for (const outputPath of outputPaths) {
    assert.ok((await readFile(diskPath(root, outputPath))).length > 0);
  }

  const parityTimes = new Map();
  for (const outputPath of outputPaths) {
    parityTimes.set(outputPath, (await stat(diskPath(root, outputPath))).mtimeMs);
  }
  await runImagePipeline({ assets: [valid], check: true, log: () => {}, root });
  for (const outputPath of outputPaths) {
    assert.equal(
      (await stat(diskPath(root, outputPath))).mtimeMs,
      parityTimes.get(outputPath),
    );
  }

  await rm(diskPath(root, "/assets/img/valid.avif"));
  await writeFile(diskPath(root, valid.fallbackPath), "stale");
  const staleBefore = await stat(diskPath(root, valid.fallbackPath));
  await assert.rejects(
    runImagePipeline({ assets: [valid], check: true, root }),
    /Image output parity check failed:[\s\S]*valid\.jpg: invalid image[\s\S]*valid\.avif: missing or unreadable/u,
  );
  assert.equal(
    (await stat(diskPath(root, valid.fallbackPath))).mtimeMs,
    staleBefore.mtimeMs,
  );
});

test("AVIF parity is independent of host libvips concurrency", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "lauren-images-"));
  const hostConcurrency = sharp.concurrency();
  t.after(async () => {
    sharp.concurrency(hostConcurrency);
    await rm(root, { force: true, recursive: true });
  });

  // Detailed content makes the AVIF encoder output thread-count sensitive.
  const width = 192;
  const height = 144;
  const pixels = Buffer.alloc(width * height * 3);
  let seed = 7;
  for (let index = 0; index < pixels.length; index += 1) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    pixels[index] = ((index % (width * 3)) + (seed >>> 24)) & 255;
  }
  const canonical = await sharp(pixels, { raw: { channels: 3, height, width } })
    .jpeg({ quality: 95 })
    .toBuffer();
  const detailed = { ...asset("detailed"), height, width };
  const avifPath = "/assets/img/detailed.avif";
  await put(root, detailed.sourcePath, canonical);

  sharp.concurrency(1);
  await runImagePipeline({ assets: [detailed], log: () => {}, root });
  assert.equal(sharp.concurrency(), 1);
  const generated = await readFile(diskPath(root, avifPath));

  sharp.concurrency(3);
  await runImagePipeline({
    assets: [detailed],
    check: true,
    log: () => {},
    root,
  });
  assert.equal(sharp.concurrency(), 3);
  await runImagePipeline({ assets: [detailed], log: () => {}, root });
  assert.ok((await readFile(diskPath(root, avifPath))).equals(generated));

  const incorrect = await sharp(canonical)
    .negate()
    .avif({ quality: 60, effort: 4 })
    .toBuffer();
  await writeFile(diskPath(root, avifPath), incorrect);
  await assert.rejects(
    runImagePipeline({ assets: [detailed], check: true, root }),
    /Image output parity check failed:[\s\S]*detailed\.avif: content mismatch/u,
  );
});
