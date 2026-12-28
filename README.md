# Realm Wrapped

[![CI](https://github.com/wookja-0/realm-wrapped/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/wookja-0/realm-wrapped/actions/workflows/release.yml)
[![gnoland-1: live](https://img.shields.io/badge/gnoland--1-live-2EA043.svg)](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1)
[![Gnome Tavern: Builder Award](https://img.shields.io/badge/Gnome%20Tavern-Builder%20Award-F2A93B.svg)](https://dorahacks.io/hackathon/gnome-tavern/winner)
[![realm tests: 33 unit · 3 golden](https://img.shields.io/badge/realm%20tests-33%20unit%20%C2%B7%203%20golden-6E56F0.svg)](#tests)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Your gno.land Mainnet Season 1, unwrapped, then signed on chain.**

Paste a `g1…` address and get a recap of the season: when you arrived, the realms you called, your
swaps and gas, a season persona, achievements, and cards to share. Then sign the **season yearbook**,
a realm on gno.land mainnet that checks your persona, achievements and numbers against a Merkle root of
every recap and draws your season card on chain. Then take your seat in **the lounge**, a second realm
with a table of nine for every Season 1 persona.

**[Open the app](https://realmwrapped.wookjin.cloud)** ·
**[The yearbook on gnoweb](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1)** ·
**[The lounge](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/lounge/v1)** ·
**[Demo video (1:52)](https://www.youtube.com/watch?v=CGyRH1aErYk)** ·
[Check it on chain](#check-it-on-chain) ·
[Security model](#security-model)

![A recap: the season persona Realm Hopper with its pixel badge, its rank among Realm Hoppers, and the first headline cards](docs/screenshots/recap.png)

<p align="center">
  <img src="docs/screenshots/card-site-vs-chain.png" width="480" alt="The same DeFi Pilot card twice: on the left as the site draws it, on the right as the yearbook realm draws it on chain">
  <br>
  <sub>The same signature's card, as the site draws it (left) and as the realm draws it on chain (right).</sub>
</p>

Built for the [Gnome Tavern](https://dorahacks.io/hackathon/gnome-tavern) hackathon, where it won a
[Builder Award](https://dorahacks.io/hackathon/gnome-tavern/winner), one of 16 winners among
972 builds. The yearbook, its on-chain cards, the lounge, the Merkle claims and the signing flow were
built during the program; the recap site existed before it
([what was built when](#built-during-gnome-tavern)).

## Contents

- [From a recap to a signature](#from-a-recap-to-a-signature)
- [Check it on chain](#check-it-on-chain)
- [What it is](#what-it-is)
- [How it works](#how-it-works)
- [The yearbook realm](#the-yearbook-realm)
- [Deployments](#deployments)
- [Security model](#security-model)
- [Tests](#tests)
- [The recap](#the-recap)
- [Privacy](#privacy)
- [Built during Gnome Tavern](#built-during-gnome-tavern)
- [Run it yourself](#run-it-yourself)

## From a recap to a signature

[![The demo video: the recap, a real Adena signature, the card drawn on chain, the lounge, and the root rebuilt from mainnet](https://img.youtube.com/vi/CGyRH1aErYk/maxresdefault.jpg)](https://www.youtube.com/watch?v=CGyRH1aErYk)

*[Watch the demo (1:52)](https://www.youtube.com/watch?v=CGyRH1aErYk): recorded on onyx-1, the testnet, where every transaction in it is live. The same packages now run on mainnet.*

The first three steps need no wallet; the whole path takes a few minutes.

1. **[A shared recap](https://realmwrapped.wookjin.cloud/s1/s/eev8shll133d)**: a real Season 1 recap,
   as a share link shows it (no address in it). Press **Play your story** for the full-screen version.
2. **[The yearbook on gnoweb](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1:s1)**: the
   season's cards, newest first, drawn by the realm itself, and the root they're checked against.
3. **[The lounge](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/lounge/v1)**: the first table with a
   free seat, its empty seats waiting for the personas that haven't shown up.
4. **Sign the demo season** with any [Adena](https://adena.app) address, no Season 1 activity needed:
   1. Have a little GNOT in Adena on gno.land mainnet. Signing costs about 0.3 GNOT, nearly all of it a
      storage deposit you get back if you take the signature back, unless the chain is restricting GNOT
      transfers then ([Costs](#costs)).
   2. On the [home page](https://realmwrapped.wookjin.cloud), scroll to **Try signing the yearbook**,
      leave a line and press **Sign the demo with Adena**. Adena switches to gno.land mainnet for the transaction.
   3. The card then offers the lounge: leave a line for the bar and press **Take a seat with Adena**.
      Your card shows on the [demo season's page](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1:demo).
5. **With Season 1 activity**, paste your address (or **Connect Adena**) on the home page. Your recap
   ends with **Sign the Season 1 yearbook**: the same flow, with your persona, achievements and numbers
   proven against the season's root, then your persona's seat in the lounge.

gnoweb's own forms on these pages print `gnokey` commands; with Adena, sign and sit from the site.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/album.png" alt="Season 1 on gnoweb on mainnet: the season's status and signer count, a DeFi Pilot card drawn by the realm with its line, signers per persona, and the root with the mainnet block it runs to"></td>
    <td width="50%"><img src="docs/screenshots/lounge.png" alt="The lounge on gnoweb on mainnet: table 1 with one seat taken by a DeFi Pilot card and its line, the other personas' seats drawn as dashed, faded outlines"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/yearbook.png" alt="The yearbook card on a recap after signing: signed on chain as DeFi Pilot, a link to the card, and seated at table 1 in the lounge"></td>
    <td width="50%"><img src="docs/screenshots/demo.png" alt="The demo season on gnoweb on mainnet: open to every address, a Visitor card signed at block 2,279,266 with its line"></td>
  </tr>
</table>

## Check it on chain

| What we say | Where to see it |
|---|---|
| The yearbook and the lounge run on mainnet | [yearbook](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1) and [lounge](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/lounge/v1) on gnoweb; their **Source** tabs are [`gno/r/wrapped/v3`](gno/r/wrapped/v3) and [`gno/r/lounge`](gno/r/lounge) under their mainnet paths ([`gno/mainnet.sh`](gno/mainnet.sh) changes the paths and nothing else). The same packages run on [Onyx](https://onyx.testnets.gno.land/r/nym-realmwrapped001/wrapped/v3), the testnet. |
| They passed the chain's automated package checks | mainnet's gpas lists [the yearbook](https://gpas.gno.land/?path=gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1), [the lounge](https://gpas.gno.land/?path=gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/lounge/v1) and [the card](https://gpas.gno.land/?path=gno.land/p/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/card/v0); Onyx's did too. |
| The cards are drawn on chain | The images on the realm's pages are SVGs that [`p/card`](gno/p/card) builds in the query; the page has no other source. Set side by side with the site's card for the same signature, 98% of the pixels match. |
| Nobody can sign with another address's recap | The realm builds the leaf from the caller's address ([`Sign`](gno/r/wrapped/v3/wrapped.gno)); `TestSignRejectsAnotherAddressesProof` replays one address's proof from another, `TestSignRejectsOtherNumbers` changes a number. |
| The root is the one mainnet gives | The [season's page](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1:s1) shows the root and its mainnet block (2272192, 5,675 addresses); `wrapped root 2272192` rebuilds it from the public indexer ([Check the root](#check-the-root)). We did, on another machine, and got the same root. |
| The recap numbers come from mainnet | The batch reads `gnoland-1` through the public [tx-indexer](https://github.com/gnolang/tx-indexer); every day on a recap's calendar links its transactions on [Gnoscan](https://gnoscan.io). |
| Activity so far | Mainnet, live since 2026-12-14: one Season 1 signature (block 2279234), one lounge seat and one demo signature (block 2279266) from the author's personal wallet, through the site. The first visitor signed the demo on 2026-12-28 (block 2581328). Onyx has the same from the author, plus the demo video's throwaway wallet at the lounge bar. Any other is someone trying it. |

## What it is

Three parts: a recap off chain, and two realms on chain.

- **The recap** (off chain): a Go batch follows `gnoland-1` live and builds a recap per address: a
  persona out of nine, eleven achievements with their rarity, ranks, a calendar, realms and GnoSwap
  activity. A Next.js site shows it, in five languages, with share links that never carry the address.
- **The yearbook** (`r/wrapped/v3`): each address signs its own season. The persona, achievements and
  card numbers it signs with are proven against a Merkle root of every recap, and the realm draws the
  signature as the season's trading card, the site's own, in an SVG built on chain. Other realms read a
  signature with `PersonaOf`, `HasAchievement` and `CardOf`.
- **The lounge** (`r/lounge`): tables of nine seats, one per persona. It keeps no list of who is who: it
  asks the yearbook. A table fills only when all nine personas have shown up, so the rare ones (31
  Builders against 2,353 First Steps) decide how many tables there are. Demo signers stand at the bar.

Season recaps are usually a picture you post and forget. Here the season ends up as state on chain,
signed by the people in it, and a realm that composes with it.

## How it works

```mermaid
flowchart LR
  chain[(gnoland-1)] --> indexer[tx-indexer] --> batch
  batch -->|recap JSON| api --> web[web: Next.js]
  batch -->|claim: Merkle root + proofs| api
  admin([admin]) -->|SetRoot| realm[[yearbook realm<br/>gnoland-1]]
  web -->|leaf + proof| adena([Adena]) -->|Sign| realm
  realm -->|Render| gnoweb
  realm -->|PersonaOf · CardOf| lounge[[lounge<br/>gnoland-1]]
```

1. The batch builds every address's recap from mainnet, then `wrapped claim` snapshots the season into
   a Merkle tree: one leaf per address, `season|address|persona|ids|numbers` (achievement ids sorted and
   comma-joined; transactions, active days, arrival day and the top percent within the persona), in
   Tendermint's simple Merkle tree, the one Gno's `crypto/merkle` verifies.
2. The admin posts the root with `SetRoot`, naming the mainnet block its data runs to and each persona's
   and achievement's share of the season, which sets the cards' rarities.
3. On the recap, **Sign with Adena** fetches the address's leaf and proof and sends `Sign` with them.
   The realm rebuilds the leaf from the **caller's** address and verifies it against the root.
4. Adena doesn't always answer once it has switched networks for a transaction, so the site also polls
   the chain and shows the signature as soon as the realm has it.

```mermaid
sequenceDiagram
  participant U as You (Adena)
  participant W as Realm Wrapped
  participant R as yearbook realm
  W->>W: GET /api/claim/s1/<you>
  W->>U: Sign(s1, persona, ids, numbers, index, total, proof, line)
  U->>R: signed transaction on gnoland-1
  R->>R: leaf = s1|caller|persona|ids|numbers, verify against root
  R-->>W: PersonaOf(s1, you) = persona
```

## The yearbook realm

`gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1` on mainnet
(`gno.land/r/nym-realmwrapped001/wrapped/v3` on Onyx), source in [`gno/r/wrapped/v3`](gno/r/wrapped/v3),
with the card in [`gno/p/card`](gno/p/card) and the lounge in [`gno/r/lounge`](gno/r/lounge).

| Function | Who may call | What it does |
|---|---|---|
| `Sign(season, persona, ids, numbers, index, total, proof, line)` | a wallet, for its own address | Verifies the caller's leaf against the season's root and records the signature. Signing again replaces the line and keeps its place. |
| `SignDemo(line)` | a wallet | Signs the open `demo` season as a Visitor, with no proof. |
| `Unsign(season)` | a wallet, for its own signature | Takes the signature back; the chain returns its storage deposit to the signer, except while it restricts GNOT transfers. |
| `PersonaOf` · `HasAchievement` · `CardOf` · `Signers` · `Root` | anyone, other realms too | Read a signature, its card as a markdown image, a count, or a season's root and block. |
| `SetRoot(season, root, dataAsOf, block, shares, final)` | admin | Posts or replaces a season's root; a final season can't change. Emits `RootPosted`. |
| `Hide(season, addr, hidden)` | admin | Hides an address's lines, even ones it signs later, or shows them again. |
| `SetAdmin(addr)` · `Admin()` | admin · anyone | Hands on or reads the admin role. |

| gnoweb page | Shows |
|---|---|
| [`:`](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1) | Every season with its newest cards |
| [`:s1`](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1:s1) | The season's cards, newest first, nine a page (`?after=<address>` for older), its signers per persona, and its root |
| [`:demo`](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1:demo) | The demo season, with a form to sign it from gnoweb |
| `:s1/<address>` | One signature: its card, line, persona, achievements and block |

The lounge's `Enter(line)` takes the caller's seat (or a place at the bar); `TableOf`, `IsFull` and
`FullTables` read it. It emits `Seated` and `TableFull`.

**Limits.** A line is at most 140 characters and renders as escaped plain text. Every page reads at
most nine signatures, and the lounge's bar looks at the newest fifty guests, however many there are.
Every call refuses coins, and only a wallet (a direct call) can sign, take back or take a seat.

### Costs

Measured on gnoland-1 on 2026-12-14, except the rows marked local, measured on a local chain. Storage
costs 100 ugnot a byte; `GNOT` = 1,000,000 ugnot.

| Action | Gas used | Storage | Paid |
|---|---:|---:|---|
| Deploy `p/card` | 180,265,938 | 193,750 bytes | 19.4 GNOT deposit |
| Deploy the yearbook | 49,796,434 | 37,227 bytes | 3.7 GNOT deposit |
| Deploy the lounge | 17,861,258 | 19,428 bytes | 1.9 GNOT deposit |
| `SetRoot` (Season 1) | 12,039,514 | 7,996 bytes | 0.80 GNOT deposit |
| `Sign`, Season 1 (block 2279234) | 13,423,804 | 2,704 bytes | 0.270 GNOT deposit, 0.015 GNOT fee |
| `SignDemo` (block 2279266) | 6,180,011 | 2,664 bytes | 0.266 GNOT deposit, 0.007 GNOT fee |
| `Enter`, the first seat at a table (block 2279238) | 8,800,537 | 4,702 bytes | 0.470 GNOT deposit, 0.010 GNOT fee |
| `Enter`, any other seat (local) | about 11M | about 3,400 bytes | about 0.34 GNOT deposit |
| `Unsign` (local) | about 9M | | the deposit comes back (0.36 of 0.37 GNOT in our test) |
| Drawing a card (local) | about 12M | | a query: free |

A signature is one object that names its neighbours in the album, rather than an entry in several
lists, so each signer pays for a single object. Later signers pay a little more than the first (about
3,700 bytes on a local chain), as the signature before theirs learns its new neighbour.

### Check the root

The realm can't read mainnet, so a season's root is the admin's word until you check it. Every root
names the mainnet block its data runs to ([`Root`](gno/r/wrapped/v3/wrapped.gno), the season's page and
the `RootPosted` event), and anyone can rebuild it from mainnet up to that block:

```sh
docker compose build batch
docker compose run --rm batch root <block>   # a quarter of an hour: it reads the season off the public indexer
```

It prints the root, the date and the shares to compare with the ones on chain. It uses a directory of
its own, so it doesn't touch a running site's data.

## Deployments

### Mainnet (`gnoland-1`)

Under the deployer's address, `g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k`, since mainnet has no name
namespaces yet. The code is the Onyx code; [`gno/mainnet.sh`](gno/mainnet.sh) changes the package paths
and nothing else, and CI runs the tests on that copy too.

| Package or call | Height | Tx | |
|---|---:|---|---|
| [`p/…/card/v0`](https://gno.land/p/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/card/v0) | 2274383 | `elhHd5ruWOt+JmUKkSnFd9D7PRCLHIb0J6/rdHrHAhc=` | The card |
| [`r/…/wrapped/v1`](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1) | 2274554 | `YQlFknllL+Gg1SHq7i1c+aUHxbK/24efhiA9fcNs5nU=` | The yearbook. The site signs here. |
| [`r/…/lounge/v1`](https://gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/lounge/v1) | 2274556 | `QcHwH2mwH0ZQ2QRbvUWa0QN0/v9/a7MuyAGuiQ+orhk=` | The lounge |
| `SetRoot` (Season 1) | 2277478 | `g853NkMzbbo22ArKATZKnj0jp/fexFfr7qvwNy496J0=` | The same root as on Onyx: block 2272192, 5,675 addresses |
| `SetAdmin` | 2277482 | `fgyP97bvO8VAzIbJx5joHf3jvMIWhNoRo4eiUdyMhxQ=` | The admin role, handed to the author's personal wallet |

Mainnet enables a package an hour after its automated checks pass, and one that imports another only
after that one is enabled. The storage deposits locked: 19.4 GNOT for the card, 4.5 for the yearbook
(with the root) and 1.9 for the lounge.

### Onyx (`onyx-1`, the testnet)

In the namespace `nym-realmwrapped001`, registered with
[`r/sys/namereg/v0`](https://onyx.testnets.gno.land/r/sys/namereg/v0).

| Package | Height | Tx | |
|---|---:|---|---|
| [`p/…/card/v0`](https://onyx.testnets.gno.land/p/nym-realmwrapped001/card/v0) | 1844646 | `JXZvM6NIuup6uS7r6Wjrk2D0Ibz8pmjdeG1NT75ZtxM=` | The card |
| [`r/…/wrapped/v3`](https://onyx.testnets.gno.land/r/nym-realmwrapped001/wrapped/v3) | 1844661 | `mHF/uicH83LKdizJRtEdXSPO3hdap7ge1qVNDGIpHiM=` | The yearbook, as in the demo video |
| [`r/…/lounge`](https://onyx.testnets.gno.land/r/nym-realmwrapped001/lounge) | 1844674 | `xcKZulo5VTx7ioXf/A1+uZqx2rom/bMXFkzk+5VhLcg=` | The lounge |
| [`r/…/wrapped/v2`](https://onyx.testnets.gno.land/r/nym-realmwrapped001/wrapped/v2) | 1755141 | `mZAqsazHZoPpQNXFcv2p3H3SoEnoJ7n4iAgbuIY7xLo=` | Superseded: a table of signers, no cards |
| [`r/…/wrapped`](https://onyx.testnets.gno.land/r/nym-realmwrapped001/wrapped) | 1754155 | `usUjYCRjbWp+Osq9tZdvxzXoNXkF1usR/r2IQGvQe2o=` | Superseded: counted by walking every signer |

Deployed realms can't change, so each version has a path of its own; the older ones stay readable.

## Security model

Reviewed against gno's [contract review checklist](https://github.com/gnolang/gno/blob/master/docs/resources/gno-ai-contract-review.md).

| Attack | Why it fails |
|---|---|
| Signing with someone else's recap | The leaf is built from `cur.Previous().Address()`; a proof only verifies for the address in its leaf. |
| A better persona, more achievements, bigger numbers | They are all part of the leaf; any change breaks the proof. |
| Taking someone else's signature, and its deposit | `Unsign` only ever removes the caller's own. |
| A contract signing, or filling the demo season | Signing, taking back and taking a seat need a direct call from a wallet (`IsUserCall`). |
| Coins sent by mistake getting stuck | Every call refuses attached coins, so the transaction reverts and the coins stay with the sender. |
| Markdown or HTML injection in a line | Lines render through `p/nt/markdown/sanitize` as escaped inline text; cards set their text as outlines, never as markup. |
| A page too big to render | Pages read at most nine signatures and counts are kept, never computed by walking. |
| A hidden line coming back | Hiding is kept per address, apart from the signature, so signing again or anew doesn't undo it. |
| Rewriting a finished season | `SetRoot` refuses a season marked final. |

**What the admin can do:** post or replace the root of a season that isn't final, hide lines, and hand
the role on. **What it can't:** sign or take back for anyone, change a signature, or touch coins (the
realms hold none).

**What you trust.** The realm can't read mainnet, so a root is the admin's word until checked. Each one
names its mainnet block, and [`wrapped root`](#check-the-root) rebuilds it from public data.

**What it doesn't do (yet).**

- The demo season is open by design: one person with many wallets can sign it many times, each paying
  its own deposit.
- A lounge seat is kept for good: taking a signature back leaves the seat to its card's outline, and
  no deposit for it comes back.
- The admin is a single key: on mainnet, the author's personal wallet, which the deploy key handed
  the role to with `SetAdmin`.
- Season 1's root is a snapshot; activity after its block counts once a new root is posted.
- A root rebuilds the same only while the public indexer returns the same transactions. An earlier
  root was built from a cache that an older indexer had filled with signers the public one no longer
  returns (session-key transactions), and didn't rebuild; the site's cache was fetched again from the
  public indexer and the root reposted.
- The Onyx copies are on a testnet, which may be reset; the site signs on mainnet.

## What has been checked

- **On gnoland-1, with a real Adena wallet:** deploying the three packages (enabled by the chain's
  approval service), posting the Season 1 root, handing the admin role on, then signing Season 1 and
  the demo season and taking a lounge seat from the site, and the pages that show them.
- **On onyx-1, with a real Adena wallet:** deploying the three packages, posting the Season 1 root,
  signing Season 1 and the demo season from the site, taking a lounge seat from the site, and the
  pages that show them.
- **On a local chain (gnodev), with a Merkle tree from the batch's own claim code:** eleven signers
  across all nine personas, forged proofs and numbers refused, the lounge with a stranger turned away
  and a demo signer at the bar, taking signatures back from any place in the album, and the refund.
- **From mainnet:** Season 1's root (block 2272192), rebuilt on another machine from the public indexer, is the one on chain.
- **Not checked yet:** a full table of nine, `Unsign` on a public chain, and the album past one page
  there, since they need more signers than one.

## Tests

| Part | Tests |
|---|---|
| Yearbook realm v3 | 22 unit tests and 3 golden filetests: every test vector, forged proofs and numbers, paging, taking signatures back from any place, wallets only, hidden lines, roots |
| Card package | 4: every persona's card is safe in markdown, every character it sets has an outline |
| Lounge | 7: tables of nine, the bar, strangers turned away, the host |
| batch (Go) | 25, including the Merkle tree against the realm's test vectors |
| api (Go) | 13 |
| web | 138 Vitest and 118 Playwright end-to-end tests, including signing with a stubbed Adena, a chain that doesn't answer, and a phone-sized layout |

CI runs all of it on every pull request, the realms against gno master. The whole flow also ran on a
local chain: posting a root from the batch's own claim snapshot, signing, refused forgeries, the
lounge, and taking a signature back.

```sh
cd gno && gno test ./p/card ./r/wrapped/v3 ./r/lounge && gno lint ./p/card ./r/wrapped/v3 ./r/lounge
cd batch && go test ./...
cd web && npm test && npm run e2e
```

## The recap

- **Season persona**: one of nine, picked by rules checked in order, with the reason in your own
  numbers. The pixel badge flips to show your rank among the same persona.
- **Achievements**: eleven, from Early Arrival to Citizen (a governance vote) and Token Gardener
  (GnoSwap liquidity, staking or delegation), each with its rarity. The rest wait as silhouettes with
  their rule, and while the season is live, **Next up** shows how close you are.
- **Your season in numbers**: arrival day and order, transactions, a calendar with your longest streak
  (each day links to Gnoscan), your hours in your own time zone, your top realms and your place among
  each one's callers, swaps, positions and votes.
- **Story mode**: the recap as full-screen cards, ending with a certificate once the season is over.
- **Sharing**: a post for X and Discord, a 1200×630 preview card, a 1080×1920 image and a 1080×1350
  trading card. **Compare** puts two share links side by side.
- **Around the season**: `/personas` and `/personas/<id>`, `/season` for the whole chain, and up to five
  wallets added up on one page.
- **A sample recap** at `/sample`, from made-up activity, for a look without an address.
- **Five languages** (English, Korean, Japanese, Chinese, Spanish), starting in the browser's, light and
  dark, and a Table view for every chart.

The rules are in [`batch/build.go`](batch/build.go) and [`batch/achievements.go`](batch/achievements.go).

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home.png" alt="The home page: the season's live address and transaction counts, paste an address or connect Adena, with pixel badges floating around Unwrapped"></td>
    <td width="50%"><img src="docs/screenshots/share.png" alt="Share your Wrapped: the trading card, buttons to share or save, the preview card for X and Discord, and Compare"></td>
  </tr>
</table>

![The Season 1 set on the home page: nine trading cards, one per persona, fanned out, each with the season's real numbers](docs/screenshots/season-set.png)

<p align="center">
  <img src="docs/screenshots/story-arrival.png" width="220" alt="Story mode on a phone: arrived on mainnet on day 22">
  <img src="docs/screenshots/story-achievements.png" width="220" alt="Story mode: the achievements unlocked">
  <img src="docs/screenshots/story-persona.png" width="220" alt="Story mode: the season persona, Realm Hopper">
</p>

## Privacy

The site sets no cookies and loads no third-party scripts. Visits are counted on the server as per-day
totals only; no IP address, wallet address or user agent is stored (`api/stats.go`).

All data is public on-chain data, and share links still never carry the address:

- Each address gets a random share ID (`/s1/s/<id>`), not derived from the address.
- Behind a share link the recap is redacted: no address in any form, no transaction hash, no exact
  arrival order, no hour-by-hour pattern, and realm paths that contain the address are masked.
- Persona pages show aggregates only, leave bots out, and hide anything counted over fewer than five
  addresses.

Exact stats are still derived from public data, so a determined person could match a shared recap
against the chain. Share links prevent casual exposure; they don't make a recap anonymous.

Signing the yearbook is different: a signature is public by design, with your address, persona,
achievements, card numbers and line. You can take it back with `Unsign`, though the chain's history
keeps the transactions.

## Built during Gnome Tavern

The recap site started on 2026-10-20 as a Mainnet Season 1 recap and took the name Realm Wrapped for
the hackathon. The git history has every step.

| When | What |
|---|---|
| Before 2026-11-23 | The recap: the live batch, the api, the site, personas, achievements, share links and story mode |
| 2026-12-04 – 12-07 | Its own host, collectible cards with rarity foils, per-day visit totals |
| 2026-12-10 | **The yearbook realm** and its namespace, **Merkle claims** from the batch, **signing with Adena** from the recap, the open **demo season**, a full redesign, Japanese, Chinese and Spanish, and a CDN |
| 2026-12-10 | **Realm v2** (refused coins, paged signers, golden filetests), CI for the realms against gno master |
| 2026-12-11 | **Cards drawn on chain** (`p/card`), **yearbook v3** with proven numbers and `Unsign`, **the lounge**, and `wrapped root` to check a root |
| 2026-12-14 | Deployed to onyx-1; the Season 1 root posted; a lounge seat from the site with Adena |
| 2026-12-14 | **Deployed to mainnet** (`gnoland-1`): the same three packages, the Season 1 root, and the site signing there |
| 2026-12-22 | Won a [Builder Award](https://dorahacks.io/hackathon/gnome-tavern/winner) |

## Run it yourself

Requires Docker.

```sh
cp .env.example .env                          # optional: every setting has a default
docker compose up -d --build ingest api web   # live batch, api on :8080, web on :3000
docker compose logs -f ingest                 # follow the chain
```

Open http://localhost:3000. The first start fetches the whole season from the indexer (about 180 range
queries, a few minutes, ~20 MB); after that only new blocks. Back up `data/share-ids.json`: share links
depend on it.

To deploy your own yearbook, build a claim snapshot, deploy the three packages under your namespace and
post the root. [`gno/mainnet.sh`](gno/mainnet.sh) writes the packages with their paths changed to an
address's namespace and tests them; deploy the card first, then the yearbook,
then the lounge. On mainnet each package is enabled an hour after its checks pass.

```sh
docker compose stop ingest && docker compose run --rm batch claim   # data/out/s1/claim/root.json
docker compose start ingest
(cd gno && ADDR=<addr> ./mainnet.sh)                                # gno/.mainnet/{p/card,r/wrapped,r/lounge}
gnokey maketx addpkg -pkgdir ./gno/.mainnet/p/card -pkgpath gno.land/p/<addr>/card/v0 \
  -gas-fee 1000000ugnot -gas-wanted 400000000 -broadcast -chainid gnoland-1 \
  -remote https://rpc.gno.land:443 <key>
# the same for r/wrapped (gno.land/r/<addr>/wrapped/v1) and r/lounge (gno.land/r/<addr>/lounge/v1)
gnokey maketx call -pkgpath gno.land/r/<addr>/wrapped/v1 -func SetRoot \
  -args s1 -args <root> -args <date> -args <block> -args <shares> -args false \
  -gas-fee 1000000ugnot -gas-wanted 30000000 -broadcast -chainid gnoland-1 \
  -remote https://rpc.gno.land:443 <key>
```

On Onyx, use `-chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443`.

Then point the site at it with `NEXT_PUBLIC_YEARBOOK_REALM_PATH`.

<details>
<summary>How the batch follows the chain</summary>

```
                 ┌──────────── HTTP catch-up ────────────┐
tx-indexer ──────┤                                        ├──▶ batch (ingest) ──▶ data/out ──▶ api ──▶ web ──▶ browser
 (gnoland-1)     └──── GraphQL WebSocket subscription ────┘
```

- **batch** (Go) catches up with range queries, then follows new blocks over the tx-indexer's GraphQL
  subscriptions. It applies a block once all of its transactions have arrived, rewrites changed
  per-address JSON every couple of seconds, and refills any gap with range queries. Users never hit
  the indexer.
- Every range is checked against its blocks' tx counts before it's cached. On start, and when a check
  every 10 minutes finds the cache's tx count differing from the chain's `total_txs`, the batch
  verifies every cached chunk and fetches again the ones that don't add up.
- **api** (Go) serves the batch output read-only. **web** (Next.js) reads only the api.

One-off commands: `docker compose run --rm batch stats` (distributions, read-only), `build` (rebuild
from the cache), `verify` (check the cache against the chain) and `claim` (a yearbook snapshot). `fetch`,
`verify`, `build` and `all` take a lock on the data directory, so they refuse to run while `ingest` is up.

</details>

<details>
<summary>Configuration</summary>

`docker compose` reads [`.env`](.env.example). Outside compose, each service reads its own environment.

**batch**

| Env | Default | |
| --- | --- | --- |
| `INDEXER_URL` | `https://indexer.gno.land/graphql/query` | tx-indexer GraphQL endpoint (`gnoland-1`) |
| `INDEXER_WS_URL` | `INDEXER_URL` with `https`→`wss` | GraphQL WebSocket endpoint |
| `CHUNK_BLOCKS` | `10000` | blocks per range query |
| `REQUEST_DELAY` | `3s` | minimum gap between range queries |
| `DATA_DIR` | `../data` | raw cache, share IDs and output |

**api**

| Env | Default | |
| --- | --- | --- |
| `DATA_DIR` | `../data/out` | batch output |
| `LISTEN_ADDR` | `:8080` | |
| `STATS_FILE` | (memory only) | where the per-day visit totals are saved |
| `HANDOFF_FILE` | (none) | where a stopping api leaves the day's visitor hashes for the next one; must be on a tmpfs |
| `GEOIP_DB` | (no countries) | country database in MaxMind format; the image ships DB-IP's IP to Country Lite |

Endpoints: `GET /v1/{season}/{address}`, `/v1/{season}/share/{id}`, `/v1/{season}/personas`,
`/v1/{season}/season`, `/v1/{season}/{address}/days/{date}`, `/v1/{season}/claim/{address}`,
`/v1/{season}`, `/healthz`.

**web**

| Env | |
| --- | --- |
| `WRAPPED_API_URL` | api base URL (default `http://localhost:8080`) |
| `NEXT_PUBLIC_SHARE_BASE_URL` | public origin for share links and `og:image` (build time) |
| `NEXT_PUBLIC_YEARBOOK_REALM_PATH` | the yearbook realm (default `gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1`) |
| `NEXT_PUBLIC_YEARBOOK_LOUNGE_PATH` | the lounge (default `gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/lounge/v1`) |
| `NEXT_PUBLIC_YEARBOOK_CHAIN_ID`, `NEXT_PUBLIC_YEARBOOK_RPC_URL`, `NEXT_PUBLIC_YEARBOOK_GNOWEB_URL` | the chain (default gno.land mainnet: `gnoland-1`, `https://rpc.gno.land:443`, `https://gno.land`) |
| `WRAPPED_FIXTURES`, `NEXT_PUBLIC_WRAPPED_FIXTURES` | `1` serves the design fixtures (`?fixture=full`) for development and tests |

</details>

### Repository layout

```
batch/      Go: indexer → raw cache → per-address recaps, and the yearbook's Merkle claims
api/        Go: read-only HTTP API over the batch output
web/        Next.js: the recap, share pages, preview cards, and signing with Adena
gno/p/card  the season card as an on-chain SVG; gno/gen/card.py generates its art from the site's
gno/r/      the yearbook (wrapped and wrapped/v2 superseded; wrapped/v3) and the lounge
deploy/     Caddy, compose and the release script for the host
```

## License

[MIT](LICENSE). Third-party assets keep their own licenses: fonts ([Archivo](https://fonts.google.com/specimen/Archivo),
[JetBrains Mono](https://www.jetbrains.com/lp/mono/), [Silkscreen](https://fonts.google.com/specimen/Silkscreen),
SIL OFL), the Adena icon and Gnoscan mark ([onbloc](https://github.com/onbloc), GPL-3.0), the GnoSwap mark
([gnoswap-labs](https://github.com/gnoswap-labs/gnoswap-interface), GPL-3.0), the gno.land mark
([gnolang/gno](https://github.com/gnolang/gno), GNO Network GPL), and X, Discord and GitHub icons
([Simple Icons](https://simpleicons.org), CC0). Country data: DB-IP's IP to Country Lite (CC BY 4.0).
