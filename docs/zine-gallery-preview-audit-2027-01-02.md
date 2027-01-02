# Photo Zine gallery preview

Baseline: gallery deliberately rendered 36 separate CSS 3D strips instead of the interactive detail mesh. In Chrome at 393px, 35 sampled turning frames contained all 36 strips (124 samples over 14 seconds), which explains visible seams when compositing at thumbnail scale. The old script also began with a partial pull and snapback.

The inert gallery now uses one seam-free, double-sided sheet with subtle foreshortening and shading. Its autoplay performs complete page turns via click, rather than simulated multi-axis drag. It creates no WebGL context or paper textures in the gallery. Existing visibility gating and other component autoplay routines are unchanged. Full manual corner deformation, mesh and fallback on the detail remain intact; no image assets, dependency, worker, CSP or persistence changes.

Local Chrome actual gallery fixture: 393px and 1200px both completed 01→02→03→02→01 without any strip elements, and paused/settled offscreen. Browser mouse drag on detail moved 03→02→03 successfully. No claim of physical-device/WebKit FPS. Earlier experimental mesh thumbnail did not pass the complete round trip and is not part of this patch. Reusable fixture: scripts/check-zine-gallery.html (copy into local build root; optional ?width=393 or ?width=1200).
