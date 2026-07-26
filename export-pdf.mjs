import { createReadStream } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import config from "./pdf.config.mjs";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const printCssPath = path.join(projectRoot, "print.css");

const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".mp3", "audio/mpeg"],
  [".mp4", "video/mp4"],
  [".ogg", "audio/ogg"],
  [".wav", "audio/wav"],
  [".gif", "image/gif"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".webp", "image/webp"],
  [".otf", "font/otf"],
  [".ttf", "font/ttf"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
]);

function sendFile(req, res, filePath, fileSize) {
  const contentType =
    mimeTypes.get(path.extname(filePath).toLowerCase()) ??
    "application/octet-stream";
  const range = req.headers.range;

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      res.writeHead(416, { "Content-Range": `bytes */${fileSize}` });
      res.end();
      return;
    }

    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2]
      ? Math.min(Number(match[2]), fileSize - 1)
      : fileSize - 1;

    if (start > end || start >= fileSize) {
      res.writeHead(416, { "Content-Range": `bytes */${fileSize}` });
      res.end();
      return;
    }

    res.writeHead(206, {
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Content-Type": contentType,
    });
    createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Accept-Ranges": "bytes",
    "Content-Length": fileSize,
    "Content-Type": contentType,
  });
  createReadStream(filePath).pipe(res);
}

async function resolveRequestPath(requestUrl) {
  const pathname = decodeURIComponent(
    new URL(requestUrl, "http://127.0.0.1").pathname,
  );
  const relativePath = pathname.replace(/^[/\\]+/, "") || "index.html";
  const filePath = path.resolve(projectRoot, relativePath);
  const rootPrefix = `${path.resolve(projectRoot)}${path.sep}`;

  if (filePath !== projectRoot && !filePath.startsWith(rootPrefix)) {
    return null;
  }

  const fileStat = await stat(filePath);
  if (fileStat.isDirectory()) {
    const indexPath = path.join(filePath, "index.html");
    return { filePath: indexPath, fileStat: await stat(indexPath) };
  }

  return { filePath, fileStat };
}

function startStaticServer() {
  const server = createServer(async (req, res) => {
    try {
      const resolved = await resolveRequestPath(req.url ?? "/");
      if (!resolved || !resolved.fileStat.isFile()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      sendFile(req, res, resolved.filePath, resolved.fileStat.size);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}/`,
      });
    });
  });
}

async function launchBrowser() {
  if (config.browserChannel) {
    try {
      return await chromium.launch({
        channel: config.browserChannel,
        headless: true,
      });
    } catch {
      console.warn(
        `未找到 ${config.browserChannel}，改用 Playwright Chromium。`,
      );
    }
  }

  return chromium.launch({ headless: true });
}

async function waitForPageAssets(page) {
  await page.evaluate(async () => {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    await Promise.all(
      [...document.images].map((image) => {
        if (image.complete) return Promise.resolve();
        return new Promise((resolve) => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", resolve, { once: true });
        });
      }),
    );
  });
}

async function preparePage(page, pageConfig) {
  await page.emulateMedia({
    media: "screen",
    reducedMotion: "reduce",
  });
  await page.addStyleTag({ path: printCssPath });

  return page.evaluate(
    async ({
      hideNavigation,
      publicBaseUrl,
      selector,
      selectorIndex = 0,
      extraHiddenSelectors = [],
    }) => {
      document.documentElement.classList.add("pdf-export");
      if (hideNavigation) {
        document.documentElement.classList.add("pdf-hide-navigation");
      }

      document.querySelectorAll(".reveal").forEach((element) => {
        element.classList.add("visible");
        element.style.removeProperty("transition-delay");
      });

      for (const hiddenSelector of extraHiddenSelectors) {
        document.querySelectorAll(hiddenSelector).forEach((element) => {
          element.style.setProperty("display", "none", "important");
        });
      }

      document.querySelectorAll("video").forEach((video) => {
        if (!video.poster) return;
        const image = document.createElement("img");
        image.className = "pdf-video-poster";
        image.src = video.poster;
        image.alt = video.getAttribute("aria-label") || "视频封面";
        video.replaceWith(image);
      });

      if (publicBaseUrl) {
        document.querySelectorAll("a[href]").forEach((link) => {
          const originalHref = link.getAttribute("href");
          if (
            !originalHref ||
            /^(?:https?:|mailto:|tel:|javascript:)/i.test(originalHref)
          ) {
            return;
          }

          const sourcePath = location.pathname.replace(/^\//, "");
          const onlinePath = originalHref.startsWith("#")
            ? `${sourcePath}${originalHref}`
            : originalHref;
          link.href = new URL(onlinePath, publicBaseUrl).href;
        });
      }

      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );

      let target = document.documentElement;
      if (selector) {
        const matches = [...document.querySelectorAll(selector)];
        target = matches[selectorIndex];
        if (!target) {
          throw new Error(
            `找不到分页区块：${selector}（索引 ${selectorIndex}）`,
          );
        }

        const targetTop =
          target.getBoundingClientRect().top + window.scrollY;
        const bodyStyle = getComputedStyle(document.body);
        document.documentElement.style.background = bodyStyle.background;
        document.documentElement.style.setProperty(
          "--pdf-offset-y",
          `${targetTop}px`,
        );
        document.documentElement.classList.add("pdf-focus-mode");
      }

      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );

      const targetRect = target.getBoundingClientRect();
      const height = selector
        ? Math.max(targetRect.height, target.scrollHeight)
        : Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight,
          );

      return {
        height: Math.ceil(height) + 2,
        title: document.title,
      };
    },
    {
      hideNavigation:
        pageConfig.hideNavigation ?? config.hideNavigation ?? true,
      publicBaseUrl: config.publicBaseUrl,
      selector: pageConfig.selector,
      selectorIndex: pageConfig.selectorIndex,
      extraHiddenSelectors: pageConfig.hide ?? [],
    },
  );
}

async function renderPdfPage(browser, baseUrl, pageConfig) {
  const width = pageConfig.width ?? config.viewport.width;
  const context = await browser.newContext({
    viewport: {
      width,
      height: config.viewport.height,
    },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  page.on("console", (message) => {
    if (message.type() === "error") {
      console.warn(`[浏览器] ${message.text()}`);
    }
  });

  const pageUrl = new URL(pageConfig.source, baseUrl).href;
  await page.goto(pageUrl, {
    waitUntil: "load",
    timeout: pageConfig.timeout ?? 60_000,
  });
  await waitForPageAssets(page);
  const metrics = await preparePage(page, pageConfig);
  await waitForPageAssets(page);

  const measuredHeight = metrics.height;
  const requestedHeight =
    pageConfig.height === undefined || pageConfig.height === "auto"
      ? measuredHeight
      : Number(pageConfig.height);

  if (!Number.isFinite(requestedHeight) || requestedHeight <= 0) {
    throw new Error(
      `${pageConfig.name} 的 height 必须是 "auto" 或大于 0 的数字。`,
    );
  }

  const pdf = await page.pdf({
    width: `${width}px`,
    height: `${Math.ceil(requestedHeight)}px`,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    printBackground: true,
    pageRanges: "1",
    preferCSSPageSize: false,
    tagged: true,
  });

  await context.close();
  return {
    pdf,
    width,
    height: Math.ceil(requestedHeight),
    measuredHeight,
  };
}

async function mergePdfPages(renderedPages) {
  const merged = await PDFDocument.create();
  merged.setTitle("如果光有声音｜作品集");
  merged.setAuthor("《如果光有声音》项目组");
  merged.setCreator("Playwright + pdf-lib");
  merged.setProducer("Playwright + pdf-lib");
  merged.setCreationDate(new Date());
  merged.setModificationDate(new Date());

  for (const renderedPage of renderedPages) {
    const source = await PDFDocument.load(renderedPage.pdf);
    const copiedPages = await merged.copyPages(
      source,
      source.getPageIndices(),
    );
    copiedPages.forEach((copiedPage) => merged.addPage(copiedPage));
  }

  return merged.save();
}

async function main() {
  await readFile(printCssPath, "utf8");

  const { server, baseUrl } = await startStaticServer();
  let browser;

  try {
    browser = await launchBrowser();
    const renderedPages = [];

    for (const [index, pageConfig] of config.pages.entries()) {
      if (!pageConfig.source || !pageConfig.name) {
        throw new Error(`第 ${index + 1} 个页面缺少 name 或 source。`);
      }

      process.stdout.write(
        `[${index + 1}/${config.pages.length}] 正在导出：${pageConfig.name} ... `,
      );
      const rendered = await renderPdfPage(browser, baseUrl, pageConfig);
      renderedPages.push(rendered);
      console.log(
        `${rendered.width} × ${rendered.height}px` +
          (rendered.height === rendered.measuredHeight
            ? ""
            : `（内容实际高度 ${rendered.measuredHeight}px）`),
      );
    }

    const outputPath = path.resolve(projectRoot, config.output);
    await mkdir(path.dirname(outputPath), { recursive: true });
    const mergedPdf = await mergePdfPages(renderedPages);
    await writeFile(outputPath, mergedPdf);

    console.log(`\n完成：${outputPath}`);
    console.log(`共 ${renderedPages.length} 页，每页保留各自尺寸。`);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((error) => {
  console.error("\nPDF 导出失败：");
  console.error(error);
  process.exitCode = 1;
});
