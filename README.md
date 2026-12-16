# Azure Front Door architecture guide

[Open the live guide](https://mhuot-msft.github.io/azure-front-door-guide/).

The guide compares Azure Front Door tiers, routing, and origin options. It focuses on when to block direct access to an origin and when to add a firewall for inline inspection.

This is the public release repository. GitHub Pages serves `index.html` from `main`. The guide itself has no build step or runtime dependencies.

## How to use the guide

1. **Start with the decision.** Read [Where Front Door fits](https://mhuot-msft.github.io/azure-front-door-guide/#compare) for the service comparison, then check [Origins compared](https://mhuot-msft.github.io/azure-front-door-guide/#origins) for Private Link and public-origin lockdown. Open **Explore origin types and lock-down patterns** for the full table.
2. **Follow a request.** Open [The global network](https://mhuot-msft.github.io/azure-front-door-guide/#global-network) and select **Play sequence**, or step through DNS, the edge, Microsoft's backbone, and the origin. If you also need inline firewall inspection, continue to [NGFW inspection](https://mhuot-msft.github.io/azure-front-door-guide/#firewall).
3. **Choose what to show.** Open [Configure deck](https://mhuot-msft.github.io/azure-front-door-guide/#configure) using the gear in the header. Use **Guided session** for a shorter walkthrough or **Explore every slide** for the full guide. Change the environment assumptions to see how they affect the examples and recommendations.

Use the slide menu or the Previous and Next buttons to move around. Copy the URL to share a direct link to the current section. The theme button in the header switches between light and dark mode.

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
