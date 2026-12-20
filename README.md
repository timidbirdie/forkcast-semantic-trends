# Forkcast

Forkcast is a blind reading of two near videos: why one may travel farther than the other. The reading goes through meaning, cultural context, counterfactual failure paths, and a check against views that stays sealed until the end.

The method is not a validated model. No accuracy figure is claimed.

## What is in this repository

- `src/` runs the agreed graph with context isolation and a step log.
- `server.js` serves the site and the live-analysis API.
- `docs/` is the public website.
- `content/articles/` holds the essays. Code is MIT. Essay text is CC BY 4.0, Anastasia, 2026.

## Public site and live analysis

The public website is for reading. It does not contain a Grok API key and it cannot spend one.

Live analysis runs only on the backend. The key is the environment variable `XAI_API_KEY`. It is read on the server, never sent to the browser, never written into the repository, and never printed in logs.

Every live request must also send the header `X-Forkcast-Access`. The server compares it with `FORKCAST_ACCESS_TOKEN`. If that variable is unset, the server creates a token and writes it to `~/.config/forkcast/access-token` with mode `600`. The token is not printed. Read it on that computer and keep it private. A request without the matching token does not call Grok.

Public visitors can open the site. They cannot run a paid analysis unless they have the access token.

## Run the backend on a Linux computer

Requirements: Node.js 20 or newer. No packages to install. Outbound HTTPS to `api.x.ai`. Optional: a browser that can decode a video file, if you upload files instead of pasting links.

```bash
git clone https://github.com/timidbirdie/forkcast-semantic-trends.git
cd forkcast-semantic-trends
export XAI_API_KEY="the key from the xAI console"
export FORKCAST_ACCESS_TOKEN="a long random secret you choose"
node server.js
```

Then open `http://127.0.0.1:8787/`. The page asks for the access token. Paste two YouTube links, or choose two video files, and press Analyze.

The first run is strict blind mode: no views, no likes, and no comments go into the hypothesis. After the result you can open the step log, replace the cultural reading in M1 and rerun the dependent steps, or run again in traces-after mode with comments you paste.

Optional variables:

- `XAI_MODEL` defaults to `grok-4.7`.
- `XAI_REASONING_EFFORT` defaults to `low`.
- `XAI_BASE_URL` defaults to `https://api.x.ai/v1`.
- `HOST` defaults to `127.0.0.1`. Set `HOST=0.0.0.0` only if you intend other machines to reach this server. They still need the access token.
- `PORT` defaults to `8787`.

If `XAI_API_KEY` is missing, the server stays up and says live analysis is not connected. It does not fill in a fake reading.

Web search and other tools are not enabled on the model calls. Nodes do not receive the view counts. For the Mildly Elsewhere pair used in the essays, the public figures from 18 December 2026 are opened only at the check step.

```bash
npm test
```

## Licenses

Code: MIT, see `LICENSE`.

Texts, including the three essays: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribute Anastasia, Forkcast, 2026.

## Status

The graph, the two blind modes, the intervention on the cultural reading in M1, and this site are in the repository.

On 19 December 2026 the first live blind run used grok-4.7 in strict blind mode. It compared two Zack D. Films YouTube Shorts:

- Video 1: https://www.youtube.com/shorts/ukYLHNo0_mM, "Why Bees Die After They Sting You 😳 (ouch)", 116,088,032 views, published 1 July 2023.
- Video 2: https://www.youtube.com/shorts/H37JFn5z9iY, "Why Bees Die After They Sting You 😳", 13,189,901 views, published 26 January 2025.

The model received only the title and channel, and up to 4 public preview frames per video. The moving image, audio, transcript, view counts, likes, and comments were not sent.

Forkcast hypothesis H chose Video 1, the video with more views. Its reasoning: the first video's lesson can be read from the picture and is understandable to different audiences, while the second video's claim is only asserted on still frames. Baseline B, a conventional breakdown of hook, structure, and pace, chose Video 2.

Viewer comments stayed closed. The check step did not score this pair, because the view counts for these videos were not stored for the check. The pair was run in one order only. The intervention that replaces the cultural reading in M1 was not performed in this run.

The public GitHub Pages site does not run live analysis.
