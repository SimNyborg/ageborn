# Feedback for cloud builder fix55-ui (item 55 P3 UI)

Read-only for the builder. Sections are added newest last. Your reviewer's verdicts are on rev55-ui; this file carries the orchestrator's notes.

## One more item for P3 (orchestrator)
REVIEW-3 found, while reviewing ranks, that on a notched phone (844x390 with the iPhone's safe-area insets) Home's RANKED/ONLINE chip sits under the Customize tab and its "R" is cut off. It comes from main (seen at 62b4e923), not from the ranks branch. Home's chip and clipping are in your package's area (ui-2 and ui-6's clipping checks): fix it with the rest, check it with the notch inset at 844x390, and note it in your report.
