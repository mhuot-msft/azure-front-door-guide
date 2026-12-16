# Azure Front Door architecture guide

[Open the live guide](https://mhuot-msft.github.io/azure-front-door-guide/).

The guide compares Azure Front Door tiers, routing, and origin options. It focuses on when to block direct access to an origin and when to add a firewall for inline inspection.

This is the public release repository. GitHub Pages serves `index.html` from `main`. The guide itself has no build step or runtime dependencies.

## Report a problem

Use **Report a problem** at the bottom of the guide to open a [GitHub issue](https://github.com/mhuot-msft/azure-front-door-guide/issues/new) with the current section filled in. Issues are public. Do not include credentials, customer details, or other sensitive information.

## Validate changes

Open a pull request against `main`. The **Validate guide** check validates HTML and inline JavaScript, then exercises section navigation and the reporting link in Chromium.

To run the same checks locally with Node.js 24:

```sh
cd .github/guide-checks
npm ci
npx playwright install chromium
npm test
```
