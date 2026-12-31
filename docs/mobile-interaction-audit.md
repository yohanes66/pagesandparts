# Mobile interaction audit — 31 December 2026

Baseline: main at `86691fad19f106576ebc044e2e4cfd3b52ee6243` (PR #54). The audit found missed activation on Terminal submit and File Explorer rows, and a stationary mouse pointer overriding a touch-selected expanding photo. The fixes are included in the candidate build. Command menu options and edit-review phrases now also use the local tap recovery path.

Scope: **all 88 catalogue components**, on Linux WebKit 1194×834 and Chromium 393×852 with touch-enabled contexts. Each entry exercises representative primary interactions, not every possible feature combination. The 86 interactive components use browser-level touches, interrupted contacts, repeat actions and state checks; the two autonomous components check changing motion and repeated playground controls. First-pass errors due to animated elements not yet being hittable, autoplay races and test timing were rechecked rather than treated as passes. All 88 had a passing result on each engine after fixes and retests. No physical iPadOS/Android browser was available.

| Component | WebKit | Chromium | Representative actions |
|---|---|---|---|
| `ability-bar` | Pass | Pass | click |
| `accordion` | Pass | Pass | click |
| `activity-heatmap` | Pass | Pass | click |
| `agent-timeline` | Pass | Pass | click |
| `allocation-ring` | Pass | Pass | click |
| `amount-keypad` | Pass | Pass | click |
| `api-key` | Pass | Pass | click |
| `approval-card` | Pass | Pass | click |
| `before-after` | Pass | Pass | range |
| `bot-companion` | Pass | Pass | click |
| `candle-chart` | Pass | Pass | click |
| `card-carousel` | Pass | Pass | drag |
| `card-freeze` | Pass | Pass | click |
| `card-hand` | Pass | Pass | card play |
| `chat-launcher` | Pass | Pass | click |
| `cited-answer` | Pass | Pass | click |
| `code-diff` | Pass | Pass | click |
| `coin-flip` | Pass | Pass | click, drag |
| `combo-counter` | Pass | Pass | click |
| `command-menu` | Pass | Pass | type, click |
| `compare-bars` | Pass | Pass | click |
| `context-meter` | Pass | Pass | click |
| `copy-button` | Pass | Pass | click |
| `data-table` | Pass | Pass | click |
| `date-range` | Pass | Pass | click |
| `dev-terminal` | Pass | Pass | type, click |
| `dock` | Pass | Pass | click |
| `dot-buddy` | Pass | Pass | click |
| `edit-review` | Pass | Pass | click |
| `elastic-slider` | Pass | Pass | range |
| `elastic-tabs` | Pass | Pass | click |
| `expand-gallery` | Pass | Pass | click |
| `file-explorer` | Pass | Pass | click, type |
| `filter-tokens` | Pass | Pass | click |
| `funnel` | Pass | Pass | click |
| `gauge` | Pass | Pass | click |
| `growth-planner` | Pass | Pass | range |
| `health-bar` | Pass | Pass | click |
| `hero-select` | Pass | Pass | click |
| `hold-to-confirm` | Pass | Pass | hold |
| `hoop-upload` | Pass | Pass | drag, click |
| `hourglass-loader` | Pass | Pass | autonomous movement |
| `image-reveal` | Pass | Pass | click |
| `inventory-grid` | Pass | Pass | drag |
| `invite-field` | Pass | Pass | type, click |
| `joystick` | Pass | Pass | drag |
| `level-bar` | Pass | Pass | click |
| `like-button` | Pass | Pass | click |
| `live-pulse` | Pass | Pass | autonomous movement |
| `loot-chest` | Pass | Pass | click |
| `metric-grid` | Pass | Pass | click |
| `model-switcher` | Pass | Pass | model switch, click, range |
| `order-book` | Pass | Pass | click |
| `paper-shredder` | Pass | Pass | drag, click |
| `patch-bay` | Pass | Pass | click, reselect-patch |
| `photo-zine` | Pass | Pass | click |
| `pin-input` | Pass | Pass | type |
| `plan-picker` | Pass | Pass | click |
| `price-alert` | Pass | Pass | drag |
| `prize-wheel` | Pass | Pass | click |
| `prompt-box` | Pass | Pass | click, type |
| `ranking` | Pass | Pass | click |
| `receipt-list` | Pass | Pass | click |
| `reorder-list` | Pass | Pass | drag |
| `rolling-number` | Pass | Pass | click |
| `save-bar` | Pass | Pass | click |
| `scramble-text` | Pass | Pass | click |
| `seat-stepper` | Pass | Pass | click |
| `setup-list` | Pass | Pass | click |
| `side-nav` | Pass | Pass | click |
| `slide-to-send` | Pass | Pass | drag |
| `source-trace` | Pass | Pass | click |
| `spark-line` | Pass | Pass | range, click |
| `status-pill` | Pass | Pass | click |
| `stream-text` | Pass | Pass | click |
| `swap-card` | Pass | Pass | click, type |
| `swipe-deck` | Pass | Pass | drag |
| `theme-switch` | Pass | Pass | click |
| `thinking-steps` | Pass | Pass | click |
| `tilt-card` | Pass | Pass | click |
| `toast-stack` | Pass | Pass | click, drag |
| `toilet-delete` | Pass | Pass | click |
| `upload-list` | Pass | Pass | click |
| `usage-meter` | Pass | Pass | click |
| `vinyl-scrubber` | Pass | Pass | click, drag |
| `voice-orb` | Pass | Pass | click |
| `word-odds` | Pass | Pass | click |
| `workspace-switcher` | Pass | Pass | click |

Reproduce with `scripts/check-all-interactions.cjs` and `scripts/interaction-audit-plan.cjs`. The earlier repeat-tap and pointer-recovery suites remain available for deeper gesture-specific regressions.
