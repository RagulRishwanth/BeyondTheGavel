# Beyond the Gavel — Product Blueprint

## Product positioning

**Beyond the Gavel** is a cinematic IPL auction media and intelligence experience, not a conventional analytics admin dashboard.

**Tagline:** Can Data Science Think Like an IPL Franchise?  
**Audience:** Casual cricket fans by default, with deeper evidence and statistics available to analysts and data enthusiasts.  
**Two connected publications:**

1. **The Auction Story** — a magazine-style, interactive editorial feature about predicted marquee buys, bidding battles, bargains, potential disappointments, unsold candidates and franchise strategies.
2. **Beyond the Gavel** — the interactive player, team and auction intelligence platform linked from the article.

The editorial article creates curiosity. The dashboard lets readers inspect and challenge the analysis.

## Main navigation: five sections only

1. **Home**
2. **Players**
3. **Teams**
4. **Predictions**
5. **Research**

A separate, prominent **Read the Auction Story** link opens the magazine article. Post-auction evaluation lives under Research until the auction is complete.

## 1. Home — the stadium entrance

### First screen
- Full-bleed cinematic night-stadium photograph.
- Particle-scatter image interaction (signature animation 01).
- Brand mark, concise headline and one-line explanation.
- Auction date/countdown only when connected to a verified schedule source.
- Primary CTA: Explore Predictions.
- Secondary CTA: Meet the Players.
- Small source-cutoff label: "Data snapshot: 15 Dec 2026".

### Scroll sequence
1. **Players everyone is watching** — 6–8 player feature cards with portrait, role, base price and verified availability label.
2. **The biggest auction battles** — players with multiple credible team-fit candidates; show team crests and a plain-language reason.
3. **Franchise watch** — ten team cards with crest, team colour, purse, slots and biggest squad need.
4. **Potential bargains** — value candidates explained in normal cricket language.
5. **Wildcards and unsold watch** — explicitly labelled predictions, never presented as facts.
6. **Featured story** — article teaser with large editorial image and a read-more CTA.
7. **Build your squad** — CTA into the interactive auction simulator.
8. **How we know** — short methodology and data provenance links.

The homepage should feel like a sports publication. KPI tiles are supporting information, not the main visual content.

## 2. Players — the scouting room

### Player directory
- Search by player name.
- Filters: role, country, capped status, base-price band, auction set, previous IPL team, eligibility/availability.
- Portrait-first cards, with image-credit control.
- Simple labels: "Available", "Partial availability", "Withdrawn", "Needs confirmation".
- Do not show a player as fully available merely because they appeared in the 3 Dec list.

### Player profile
- Large portrait and concise player bio.
- Official auction set and base price.
- Primary role, batting hand, bowling style.
- IPL appearances and international caps from the official list.
- Historical performance panels added only after sourced statistics are ingested.
- Recent form, role-specific strengths and weaknesses.
- Estimated value and destination forecast only after modelling is validated.
- Availability timeline and source citations.
- Expandable "Deep Stats" area for advanced readers.

### Player comparison
Compare two or three players across role, IPL record, recent form, availability, valuation and squad fit. Missing data must be shown as unavailable, not zero.

## 3. Teams — ten franchise war rooms

### Franchise index
Ten large franchise cards using approved team marks, official team colours and editorial photography. Each card shows current active retained squad size, reported purse, remaining slots, overseas slots and top squad need.

### Team war room
- Team hero photograph and crest.
- Purse and vacancy summary.
- Active retained squad with overseas markers.
- Retired/withdrawn retained players shown in a separate "Unavailable since retention" note, never in the active squad.
- Plain-language needs: e.g. "needs a death-over pace option".
- Role-gap visualisation.
- Primary and alternative auction targets.
- Bidding competition and budget trade-offs.
- Predicted XI only after eligibility and team balance checks pass.
- Bench and Impact Player candidates.

### Squad layout
Clearly distinguish retained players from hypothetical auction acquisitions. Every predicted acquisition must carry a "model prediction" label.

## 4. Predictions — the auction control room

### Prediction board
For each eligible auction candidate:
- Most likely destination (if confidence supports a destination prediction).
- Alternative destinations.
- Estimated price and uncertainty interval.
- Confidence label (not a misleading pseudo-probability).
- Why the team needs the player.
- Other teams likely to compete.
- Buyback/release relationship explanation.
- Availability caveat.
- Potential unsold status where justified.

### Auction battles
A player-centred visual with competing franchise marks, budget fit, role need and a short explanation. Do not imply that a team will bid merely because it has a high compatibility score.

### Interactive simulator
- Choose a franchise.
- Browse eligible players.
- Add a player at a hypothetical bid.
- Purse, squad size and overseas slots update instantly.
- Role gaps and XI balance update.
- Undo, reset and compare conservative/balanced/aggressive strategies.
- Prevent invalid purchases and duplicate assignments.
- Clearly label this as a fan simulation, not a prediction of actual live bidding.

## 5. Research — the credibility centre

- Methodology in plain language first.
- Data sources and cutoff.
- Player rating and valuation methods.
- Historical backtesting and baseline comparisons.
- Model limitations and uncertainty.
- Eligibility and withdrawal audit.
- Prediction freeze and SHA-256 manifest.
- Post-auction evaluation after actual results are available.

## Separate editorial article — The Auction Story

**Working title:** IPL 2027: The Auction That Could Change Everything  
**Subtitle:** Beyond the Gavel's data-led preview of marquee buys, bidding battles, bargains and potential disappointments.

### Magazine-interactive story structure
1. The big picture.
2. The big money — likely marquee buys.
3. The bidding wars — players with multiple plausible suitors.
4. The hidden gems — potential value picks.
5. The wildcards — surprising destinations.
6. The unsold watch — players at risk of going unsold.
7. Boom or bust — high-risk, high-reward targets.
8. Franchise report cards.
9. Dream XIs — predicted combinations.
10. How we predicted it.

Use large photographs, pull quotes, animated statistic callouts, compact charts and short scroll-triggered reveals. Keep the prose accessible. Link each team/player story into the relevant dashboard page.

## Audience experience principles

- Default language is normal cricket language.
- Advanced metrics sit behind "See the analysis" expanders.
- A score out of 100 is never described as a probability.
- A prediction is visually distinct from a verified fact.
- Eligibility status is visible wherever a player appears.
- No player is placed in an active squad or XI if their availability is excluded or unresolved.
- All charts disclose the season range and sample size.
