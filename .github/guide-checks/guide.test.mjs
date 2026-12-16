import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { Script } from "node:vm";
import { parse } from "parse5";
import { chromium } from "playwright";

const guide = new URL("../../index.html", import.meta.url);

test("the guide parses as HTML and its inline JavaScript compiles", async () => {
  const html = await readFile(guide, "utf8");
  const errors = [];
  const document = parse(html, {
    sourceCodeLocationInfo: true,
    onParseError: ({ code, startLine, startCol }) => errors.push(`${startLine}:${startCol} ${code}`),
  });
  assert.deepEqual(errors, [], "HTML parse errors");

  function checkScripts(node) {
    if (node.tagName === "script") {
      assert.doesNotThrow(() => new Script(node.childNodes.map((child) => child.value).join(""), {
        filename: "index.html",
        lineOffset: node.sourceCodeLocation.startLine - 1,
      }));
    }
    for (const child of node.childNodes ?? []) checkScripts(child);
  }
  checkScripts(document);
});

test("section navigation updates the public report draft", { timeout: 30_000 }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5_000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const report = page.getByRole("link", { name: "Report a problem", exact: true });

    async function checkReport(section, sectionId) {
      await report.waitFor();
      const url = new URL(await report.getAttribute("href"));
      assert.equal(url.origin + url.pathname, "https://github.com/mhuot-msft/azure-front-door-guide/issues/new");
      assert.match(url.searchParams.get("body"), /This issue is public/);
      assert.ok(url.searchParams.get("body").includes(
        `Section: [${section}](https://mhuot-msft.github.io/azure-front-door-guide/#${sectionId})`,
      ));
      assert.ok(!url.searchParams.get("body").includes("private-query"));
      assert.equal(await report.getAttribute("target"), "_blank");
    }

    await page.goto(`${guide.href}?private-query=not-for-sharing#origins`);
    await page.locator("#origins").waitFor();
    await checkReport("Origins compared", "origins");

    await page.locator("#cfgBtn").click();
    await page.waitForURL((url) => url.hash === "#configure");
    await page.locator("#configure").waitFor();
    assert.equal(await page.locator("#origins").isVisible(), false);
    await checkReport("Configure deck", "configure");

    await page.goBack();
    await page.locator("#origins").waitFor();
    await checkReport("Origins compared", "origins");
    assert.deepEqual(errors, [], "Browser runtime errors");
  } finally {
    await browser.close();
  }
});

test("the network animation follows the guide theme and still plays", { timeout: 30_000 }, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" });
    page.setDefaultTimeout(5_000);
    await page.goto(`${guide.href}#global-network`);
    const animation = page.locator("#afd-global-edge-animation");
    const stage = animation.locator("#stage-title");
    const play = animation.getByRole("button", { name: "Play sequence" });
    const pause = animation.getByRole("button", { name: "Pause", exact: true });
    await stage.waitFor();

    async function checkPalette() {
      const buttonColors = (button) => {
        const { backgroundColor, color } = getComputedStyle(button);
        return { backgroundColor, color };
      };
      const animationColors = await play.evaluate(buttonColors);
      assert.deepEqual(animationColors, await page.locator("#footNext").evaluate(buttonColors));
      const background = await animation.evaluate((host) => getComputedStyle(host).backgroundColor);
      assert.equal(background, await page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor));
      return background;
    }

    const light = await checkPalette();
    await page.emulateMedia({ colorScheme: "dark" });
    assert.notEqual(await checkPalette(), light);
    await page.locator("#themeBtn").click();
    assert.equal(await checkPalette(), light);

    await animation.getByRole("button", { name: "4. Reach the origin" }).click();
    assert.match(await stage.innerText(), /configured origin/);
    await play.click();
    assert.match(await stage.innerText(), /DNS selects an edge/);
    await pause.click();
    assert.equal(await pause.isEnabled(), false);
  } finally {
    await browser.close();
  }
});
