# Feedback for cloud builder motion-lib (item 57)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## motion-lib batch 0 round 1: PASS
Judged live against 4a5bdea at 844x390 and 1280x720, and on the batch's sheets. Contract held: only art/blender, the Bonker and Pebbler sheets (with skins), the generated manifests and docs change; no sim, content or render code and no signature sheet; every attack keeps 680 ms and impactAt 0.4265; Bonker's idle is 2,513 ms in uneven steps, its hit 236 ms, its death 749 ms. C1 live: the Bonker's death is struck, held, leans back, thrown back in an arc, lands with dust and lies; no upright or head-down flashes; the club stays in hand until it drops. C3: the hit no longer stretches the Bonker upward. C5: Pebbler's sling beat sits inside the same total. C2 on the Tuskback v2 sheet (not installed): knees first, onto its belly, no legs-up.
Answers to your two questions:
1. Woolly Tuskback budget: option (a). Measure a skin against its own shipped sheet (+2%), since the woolly look was approved on its own. Then install Tuskback v2.
2. D8: yes. The runtime already drops dead flyers (motion-runtime C11), so the D8 v2 clip carries only the tumble, with fallFromMs and groundAtMs matching what the runtime does.
For batch 1: Bonker now dies on its back while the other Stone humans still use the old D1. As batch 1 re-renders them, add a side-by-side death board of each age's Commons to every push, so no two troops share a death (AI tells, X-1). Batch 1 still waits for "GO batch 1" below (FACES' complexion renders land first).

## motion-lib batch 0 round 2: PASS
Tuskback v2 and the Woolly Tuskback are installed; the look gate measures the skin against its own sheet (1.010), Tuskback at 1.004. Live: the Tuskback takes the blow, its knees go, it drops onto its belly with dust at about 330 ms and lies with its legs folded. The contract held (attack 1230 ms with impactAt 0.4634; hit 526 ms; die 1075 ms with groundAtMs 474, which the runtime's landing beat now uses); no sim, content or render code changed; D8 carries only the tumble, fitted to the runtime's fall.
Nit: tuskback.x.json lost its "poseSheet": "" and "drop": null keys; harmless if every reader defaults (the integrity tests pass), but say so in the report.
Batch 1 still waits for "GO batch 1" (FACES' merge is close: its Squire Pair is back to the shipped sheets, and it is re-splitting three cards' sheets onto main's pose-sheet layout).
