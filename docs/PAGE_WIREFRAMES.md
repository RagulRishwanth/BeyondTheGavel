# Page Wireframes — First Design Pass

These are layout contracts for the later Antigravity implementation. They are not finished UI code.

## Global shell

```text
┌──────────────────────────────────────────────────────────────────────┐
│ BTG mark   Home  Players  Teams  Predictions  Research   Read Story  │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                         PAGE CONTENT                                 │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│ About · Sources · Image credits · Methodology · Post-auction         │
└──────────────────────────────────────────────────────────────────────┘
```

Use a compact sticky header. On mobile, collapse the five sections into a clean menu; keep the Story CTA visible if space permits.

## Home

```text
┌──────────────────────────────────────────────────────────────────────┐
│ FULL-BLEED NIGHT STADIUM / PARTICLE SCATTER                           │
│                                                                      │
│ BEYOND THE GAVEL                                                     │
│ The next big auction starts before the first bid.                    │
│ 10 franchises · 282 names on final list · 1 auction                   │
│ [Explore predictions] [Meet the players]                             │
├──────────────────────────────────────────────────────────────────────┤
│ THE PLAYERS EVERYONE IS WATCHING  [portrait cards x 6]                │
├──────────────────────────────────────────────────────────────────────┤
│ THE BIGGEST BIDDING BATTLES  [player centre / team contenders]        │
├──────────────────────────────────────────────────────────────────────┤
│ FRANCHISE WATCH  [10 team cards with purse + needs]                   │
├──────────────────────────────────────────────────────────────────────┤
│ HIDDEN GEMS / WILDCARDS / UNSOLD WATCH                                │
├──────────────────────────────────────────────────────────────────────┤
│ FEATURED MAGAZINE STORY [large editorial image + headline]           │
├──────────────────────────────────────────────────────────────────────┤
│ BUILD YOUR SQUAD [simulator CTA]                                      │
└──────────────────────────────────────────────────────────────────────┘
```

## Players

```text
┌──────────────────────────────────────────────────────────────────────┐
│ PLAYER SCOUTING                                                      │
│ Search players…   [Filters]                                          │
│ Role · Country · Price · Status · Set · Previous team                │
├──────────────────────────────────────────────────────────────────────┤
│ [portrait] Name / country / role / base price / status / forecast     │
│ [portrait] Name / country / role / base price / status / forecast     │
│ [portrait] Name / country / role / base price / status / forecast     │
│ ...                                                                  │
└──────────────────────────────────────────────────────────────────────┘
```

Profile opens as a full page or large side panel with hero portrait, quick facts, recent form, stats and an expandable advanced analysis section.

## Teams

```text
┌──────────────────────────────────────────────────────────────────────┐
│ THE TEN FRANCHISES                                                   │
│ [CSK] [DC] [GT] [KKR] [LSG] [MI] [PBKS] [RR] [RCB] [SRH]             │
└──────────────────────────────────────────────────────────────────────┘
```

Each franchise war room:

```text
┌──────────────────────────────────────────────────────────────────────┐
│ TEAM HERO IMAGE + CREST + NAME                                       │
│ Purse · slots · overseas slots · active retained squad              │
├──────────────────────────────────────────────────────────────────────┤
│ WHAT THIS TEAM NEEDS  [plain-language need cards]                    │
├──────────────────────────────────────────────────────────────────────┤
│ CURRENT SQUAD  [player portrait grid, retained tags]                 │
├──────────────────────────────────────────────────────────────────────┤
│ TOP TARGETS / ALTERNATIVES  [player cards + rationale]               │
├──────────────────────────────────────────────────────────────────────┤
│ PREDICTED XI  [cricket pitch graphic + batting order]                │
└──────────────────────────────────────────────────────────────────────┘
```

## Predictions

```text
┌──────────────────────────────────────────────────────────────────────┐
│ AUCTION CONTROL ROOM                                                 │
│ [Player predictions] [Bidding battles] [Build your squad]            │
├──────────────────────────────────────────────────────────────────────┤
│ MARQUEE BUYS / VALUE PICKS / UNSOLD WATCH                            │
├──────────────────────────────────────────────────────────────────────┤
│ PLAYER → PREDICTED TEAM → PRICE RANGE → CONFIDENCE → WHY              │
├──────────────────────────────────────────────────────────────────────┤
│ AUCTION BATTLE MATRIX                                                │
├──────────────────────────────────────────────────────────────────────┤
│ INTERACTIVE FAN SIMULATOR                                            │
└──────────────────────────────────────────────────────────────────────┘
```

## Research

A clean editorial/documentation layout with methodology, sources, eligibility audit, model validation, frozen prediction manifest and post-auction scorecard.

## The Auction Story (separate editorial route)

```text
┌──────────────────────────────────────────────────────────────────────┐
│ FULL-WIDTH CINEMATIC AUCTION/STADIUM COVER                            │
│ IPL 2027: THE AUCTION THAT COULD CHANGE EVERYTHING                   │
│ By Beyond the Gavel · Data cutoff · Read time                        │
├──────────────────────────────────────────────────────────────────────┤
│ BIG PICTURE                                                          │
│ [large image] [editorial copy]                                       │
├──────────────────────────────────────────────────────────────────────┤
│ THE BIG MONEY [large player portrait + price callout]                │
├──────────────────────────────────────────────────────────────────────┤
│ THE BIDDING WARS [interactive team/player comparison]                │
├──────────────────────────────────────────────────────────────────────┤
│ HIDDEN GEMS / WILDCARDS / UNSOLD WATCH                               │
├──────────────────────────────────────────────────────────────────────┤
│ FRANCHISE REPORT CARDS + DREAM XIs                                   │
├──────────────────────────────────────────────────────────────────────┤
│ HOW WE PREDICTED IT + CTA TO DASHBOARD                               │
└──────────────────────────────────────────────────────────────────────┘
```
