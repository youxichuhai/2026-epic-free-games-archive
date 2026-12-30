# 2026 Epic Games Store Free Games Archive

[![Live Tracker](https://img.shields.io/badge/Live%20Tracker-gamerdb.org-FACC15?style=flat-square)](https://gamerdb.org/free-games/epic/)
[![Auto Sync](https://github.com/youxichuhai/2026-epic-free-games-archive/actions/workflows/update-epic.yml/badge.svg)](https://github.com/youxichuhai/2026-epic-free-games-archive/actions/workflows/update-epic.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

A clean, verified, auto-updated archive and JSON dataset of **Epic Games Store's 2026 Free Games** (Holiday Daily Mystery Games & weekly drops) with exact UTC claim windows and official store links.

> **Live Countdown & Complete Tracker:** **[gamerdb.org/free-games/epic/](https://gamerdb.org/free-games/epic/)**

---

## Holiday Sale 2026 — Free Games Archive

Epic Games kicked off the 2026 Holiday Sale with a 7-day mystery giveaway on **December 10, 2026**, followed by daily **24-hour free-to-keep drops** refreshing every day at **16:00 UTC (11:00 AM ET)**.

<!-- EPIC_TABLE_START -->
| # | Claim Window (UTC) | Game | Format | Status | Official Store Page |
|---:|---|---|---|---|---|
| 1 | Dec 10 – Dec 17, 2026 | **Skull and Bones Deluxe Edition** | 7-Day Kickoff | Expired | [Epic Store](https://store.epicgames.com/en-US/free-games) |
| 2 | Dec 17 – Dec 18, 2026 | **My Time at Sandrock** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/free-games) |
| 3 | Dec 18 – Dec 19, 2026 | **PlateUp!** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/plateup) |
| 4 | Dec 19 – Dec 20, 2026 | **1000xRESIST** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/1000xresist) |
| 5 | Dec 20 – Dec 21, 2026 | **Graveyard Keeper** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/graveyard-keeper-fa5116) |
| 6 | Dec 21 – Dec 22, 2026 | **Demonic Mahjong** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/demonic-mahjong-b2778d) |
| 7 | Dec 22 – Dec 23, 2026 | **Dungeon Clawler** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/dungeon-clawler-e9f16f) |
| 8 | Dec 23 – Dec 24, 2026 | **Fortune Seller** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/fortune-seller-218103) |
| 9 | Dec 24 – Dec 25, 2026 | **Sea of Stars: Sunset Edition** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/sea-of-stars-sunset-edition-c9cf97) |
| 10 | Dec 25 – Dec 26, 2026 | **DEATHLOOP** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/deathloop) |
| 11 | Dec 26 – Dec 27, 2026 | **UNBEATABLE** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/unbeatable-e0ea49) |
| 12 | Dec 27 – Dec 28, 2026 | **Monument Valley 3** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/monument-valley-3-e8f642) |
| 13 | Dec 28 – Dec 29, 2026 | **Alien: Isolation** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/alien-isolation) |
| 14 | Dec 29 – Dec 30, 2026 | **The Survivalists** | 24h Mystery | Expired | [Epic Store](https://store.epicgames.com/en-US/p/the-survivalists-a43bfc) |
| 15 | Dec 30 – Dec 31, 2026 | **Another Crab's Treasure** | 24h Mystery | **Live Now** | [Claim on Epic](https://store.epicgames.com/en-US/p/another-crabs-treasure-643c46) |
| 16 | Dec 31 – Jan 7, 2027 | *Mystery Game #16 — Holiday Sale 2026 (Unlocks 16:00 UTC)* | Weekly | Upcoming | [Epic Free Games Vault](https://store.epicgames.com/en-US/free-games) |
<!-- EPIC_TABLE_END -->

<!-- EPIC_LAST_VERIFIED_START -->
*Last verified: Dec 30, 2026 · 23:37 UTC*
<!-- EPIC_LAST_VERIFIED_END -->

---

## Machine-Readable Dataset (`data/epic-2026.json`)

The full dataset is maintained in [`data/epic-2026.json`](data/epic-2026.json) and updated daily via GitHub Actions right after Epic's `16:00 UTC` store rotation.

```json
{
  "title": "Monument Valley 3",
  "windowStartUtc": "2026-12-27T16:00:00Z",
  "windowEndUtc": "2026-12-28T16:00:00Z",
  "format": "24h Mystery",
  "status": "active",
  "isMystery": false,
  "storeUrl": "https://store.epicgames.com/en-US/p/monument-valley-3-e8f642",
  "originalPriceUsd": null
}
```

---

## Epic Free Games Reset Schedule

- **Holiday Daily Mystery Event (Mid-Dec – Early Jan):** Resets daily at **16:00 UTC** (11:00 AM ET / 08:00 AM PT / 00:00 UTC+8). Each drop remains free for **24 hours**.
- **Regular Weekly Schedule (Rest of the Year):** Resets every **Thursday at 16:00 UTC**. Games stay free to claim for **7 days**.
- **Keep Policy:** Completing the `$0.00` checkout permanently binds the game to your Epic Games account (no payment method required).

---

## Quick API Check (For Developers)

Inspect Epic Games Store's public free-games promotions feed directly from your terminal:

```bash
curl -s "https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US" \
  | jq '.data.Catalog.searchStore.elements[] | {title, status: (.promotions.promotionalOffers | length > 0)}'
```

---

## Related Trackers (Maintained by GamerDB)

- **[Epic Games Daily Free Games Live Tracker](https://gamerdb.org/free-games/epic/)** — hourly synced countdowns & vault archive
- **[Steam Key Drops & Mystery Giveaways](https://gamerdb.org/giveaways/steam-keys/)** — Lenovo Legion, Alienware Arena & official partner key pools
- **[Prime Gaming Free PC Games](https://gamerdb.org/free-games/prime-gaming/)** — monthly GOG & Epic redemptions via Amazon Prime
- **[Verified Game Redeem Codes](https://gamerdb.org/codes/)** — official redemption portals for HSR, Genshin Impact, ZZZ, NIKKE, DB Legends & more

---

## License

Data archive and update scripts released under the [MIT License](LICENSE). All game titles, trademarks, and store pages belong to their respective owners.
