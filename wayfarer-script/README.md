# Wayfarer script hub

Writing maintains the [script index](manifest.json) on the `wayfarer-script` branch of Lingsch/games. Gameplay selects the revision to integrate when preparing a release. Import only the files listed in the index. The rest of this branch is an inherited snapshot of the game.

## Current scripts

### December 18 · Campaign 02

[Folly review draft](campaign/folly-02.jsonl) · [Conditions and playtest](campaign/folly-02.md) · [Pangram batch log](review/batches.tsv)

VF02 is awaiting first review. No runtime import. Update the batch log alongside the Excel tracker on each writing delivery or new report. Keep a partial report separate from a complete clearance. H08 retest 03 remains together. Next are Harron, Dunmere and the opening continuity pass.

### December 18 · Main adventure

[Four Vale routes and timing plan](campaign/vale-routes.md) · [Gameplay 16.29 comparison and integration notes](campaign/choir-01.md) · [VC01 draft](campaign/choir-01.jsonl)

VC01-001–233 are unapproved. No automatic import. Run the Wenlock and Tam comparison first, then Ned. New writing is separate from all nine earlier files. The 16.28 reconciliation in the Gameplay handoff supersedes older marked-apple instructions. Never restore that clue or its follow-ups. Preserve the independent basket route and ordinary apples. H08 retest 03 stays together pending review. Defer standalone investigations. Plumb follows in VF02.

### December 16 review drafts

[Halwick 07](vale/halwick-07.jsonl) follows the graveyard voices, Ansel and Edric, and choices at the crypt. [Gameplay notes](vale/halwick-07.md)

[Halwick 08](vale/halwick-08.jsonl) covers Edwin’s inquiry, Tally’s ledger and five outcomes for the die. [Gameplay notes](vale/halwick-08.md)

[Saltmarrow 01](north/saltmarrow-01.jsonl) follows the road north to Gullwatch and six local quests. [Gameplay notes](north/saltmarrow-01.md)

First full reports, December 16. H07 42% with 96 revised entries, H08 59% with 126, S01 41% with 86. Results for the revisions alone were 7% for H07, 30% for H08 and 15% for S01. H07 closed after eight final edits without further testing. December 17 retests. H08 scored 96% AI on the 41 replacements alone. Two passed unchanged and 39 were revised again for retest. That 39-passage test also returned 96% AI. Preserve H08-048 and H08-049. The other 37 spans were revised. Keep all 39 in order for subsequent retests using Halwick_08_Retest_03_Complete.docx (988 words). S01 closed with all 86 passages in the complete review set rated human. No S01 wording changed. Human-rated wording preserved exactly. The 50-page PDF limit left part of H07-218, all of H07-219 through H07-223, and S01-206 through S01-208 unreported. Only the opening two sentences of S01-205 were reported and revised. Keep the remaining sentence unchanged pending coverage. No runtime mapping yet.

### New Vale drafts for review

[Halwick 05](vale/halwick-05.jsonl) adds 213 entries about Harry’s apples, the Cat’s bill and Florrie’s cart. [Gameplay notes](vale/halwick-05.md) propose the first inspection clue on a single red apple at Odda’s. It requires persistent identity and visible lettering.

[Little Hollin 02](vale/little-hollin-02.jsonl) adds 206 entries about Peter’s school mark, the second boat trip and the boots addressed to Bram. [Gameplay notes](vale/little-hollin-02.md) separate the green book from the existing schoolbook and the new parcel from Bram’s old boots.

[Halwick 06](vale/halwick-06.jsonl) adds 212 entries about the temporary registrar and Lo’s seven letters. [Gameplay notes](vale/halwick-06.md) cover applicants, witness choices, confidential information and the optional Cellar contact.

The first full reviews left 153 entries unchanged in Halwick 05, 163 in Little Hollin 02 and 106 in Halwick 06. Retests cleared all 60 Halwick 05 and 43 Little Hollin 02 replacements, plus 76 of the 106 Halwick 06 replacements. The next retest cleared 23 more Halwick 06 passages. The retained 30-passage set returned 7% AI-generated. Two Silas spans were revised after that test and further testing was waived. Preserve the human-rated portions of mixed entries. The original 5,000-word samples predate these changes. Use the actor keys from the earlier scripts. New people, physical markings and quest outcomes require mapping. The player sees only the text field. Do not auto-trigger a conversation on inspecting a clue.

### Earlier batches

[Halwick 04](vale/halwick-04.jsonl) adds 224 passages covering the College, ward-book and optional quarry inquiry. See the [branch and integration notes](vale/halwick-04.md). These supplement the earlier Halwick file. The full first review preserved 87 entries unchanged and revised flagged text in 137 entries. The first retest cleared 84 of those revisions. The second retest cleared 23 more. The third retest cleared six more. The final retest cleared the remaining 24 entries. All 224 have completed review across passes.

[Little Hollin 01](vale/little-hollin.jsonl) contains 263 draft passages. See the [Gameplay handoff](vale/little-hollin.md) for conditions and the first integration pass.

[Halwick 01–03](vale/halwick.jsonl) contains 505 UTF-8 JSON records, one per line. Read by stable `id`. The player sees only `text`. The `speaker`, `topic` and optional `section` fields describe the speaker or record, the keyword and the conditions for use. They are editorial descriptions. Preserve the existing game’s save keys, actor identities, topic unlocks, placeholders and quest effects when mapping them.

| IDs | Contents | Review |
| --- | --- | --- |
| H01-001 to H01-183 | Halwick Revision 5, including eight records | Reference copy |
| H02-001 to H02-058 | School, Watch, guild, market and Choir | Draft |
| H03-001 to H03-255 | Work, wages, wedding, river and displacement | 66 preserved on first review, 187 preserved across retests, 2 revised with further testing waived |
| H03-256 to H03-264 | Correspondence | Original text retained where the PDF ended |

The [earlier replacement table](https://github.com/Lingsch/games/blob/c12e40b0fce36ecce5d03e09523709fcfa9d8eec/wayfarer-handoffs/writing/Halwick-03-Replacements-02.tsv) is already applied. Do not replay it. The [writing notes](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-04-Writing.md) supply branch conditions and story context. This hub supersedes their earlier wording for these IDs.

## Gameplay release procedure

1. Fetch `wayfarer-script` and pin its commit. Read `wayfarer-script/manifest.json` and the indexed files at that commit. Check each Git blob and row count. Compare IDs and text against the last integrated version.
2. Map each selected ID to its runtime speaker, keyword and state. On first integration review overlaps between batches. For example, both Clems use the same name, but the baker and the relief worker have separate knowledge and jobs. Never merge their post-sitting memories. Test the alternative routes, evidence ownership and missing witnesses. Keep unsupported lines pending.
3. Apply mapped changes to Gameplay’s current source. Regenerate the script exports and test dialogue, conditions and existing saves before publishing. Record the hub commit, integrated IDs and deferred entries with the release. No automatic publication is configured.

## Writing updates

For regular batches, aim for 8,000 to 10,000 fresh player-facing words and supply a 5,000-word sample from the new batch with a separate key. Match Pangram reports to the tested passages and preserve human-labeled spans exactly. When the reported AI-generated share is below 10%, make any remaining useful fixes and move to new writing without another dedicated retest. Record any untested changes honestly.

Once a review document is under 1,000 words, keep that entire set of passages together in the same order for subsequent retests. Apply revisions in place only to flagged spans. Include all unchanged wording from that version in the retest document. For Halwick 06 this means retaining all 30 passages from the 928-word version.

Keep existing IDs stable when revising text. Assign new IDs for new lines. Update the index with each batch and verify the files at the final commit. Keep review samples and reports separate from runtime text.
