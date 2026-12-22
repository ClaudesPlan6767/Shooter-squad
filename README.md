# SHOOTER SQUAD — Browser FPS

A single-player, offline-style 3D first-person shooter prototype designed for static hosting (including GitHub Pages).

## Files
- `index.html` — page structure and menus
- `game.js` — Three.js scene, maps, weapons, NPCs, game loop, controls
- `style.css` — interface and HUD
- `README.md` — setup and notes

## Run it
Upload all four files to the root of a GitHub repository and enable GitHub Pages for the branch/folder containing `index.html`. Open the published page in a modern browser. An internet connection is needed to load the Three.js library from jsDelivr.

## Included in this build
- 20 selectable procedural 3D arena themes/maps
- Five selectable match modes: Team Deathmatch, Free-for-All, Juggernaut, Capture the Flag, and Kill Confirmed
- 75 selectable weapon profiles across assault rifles, SMGs, LMGs, sniper/marksman rifles, shotguns, pistols, launchers, and special weapons
- 19 active NPC opponents with basic movement and combat behavior
- First-person camera, firing, hit detection, reloads, health, respawning, match timer, score and result screen
- Keyboard/mouse controls and Xbox-compatible Gamepad API input

## Controls
**Keyboard/mouse:** WASD move, mouse aim, left click fire, R reload, Space jump, Shift sprint, number keys switch weapon, Esc pause.

**Xbox controller:** Left stick move, right stick aim, RT fire, A jump, X reload, Y switch weapon, Menu pause. Button mappings can vary by browser/controller.

## Important limitations
This is an early playable prototype, not a finished commercial FPS. Matches are local single-player bot matches; there are no online multiplayer servers, matchmaking, accounts, or network synchronization. The five modes are selectable, but this prototype does not yet implement every mode-specific objective to full production quality. The arenas are procedurally assembled from shared building pieces rather than 20 individually authored maps. Weapon entries are gameplay profiles and do not represent 75 separately modeled 3D guns. NPC behavior is intentionally lightweight. Audio is synthesized in-browser.

Future updates can add bespoke map art, deeper objective logic, animations, weapon models, sound assets, accessibility options, and real multiplayer infrastructure.


## Update notes — visual and controller pass
- Preserves the existing main-menu HTML and CSS presentation.
- Adds a first-person procedural weapon model with category-specific silhouettes.
- Adds small dark rectangular travelling bullet visuals and distinct rocket-shaped projectiles for launcher profiles.
- Adds map-specific landmark structures and layout signatures in addition to the original biome generation.
- Adds a player health bar and camera-facing enemy health bars that track NPC health.
- Adds basic gamepad navigation for visible menu, pause, and results controls using the left stick/D-pad, A, B, and Menu.
- This remains a prototype: weapon models are procedural approximations, not individually authored real-world replicas; map layouts are procedurally varied; objective-mode completeness and real online multiplayer remain future work.


## Final combat update
- Team-aware blue/red NPC targeting and ally filtering.
- NPCs can engage opposing NPCs and the opposing player.
- Difficulty-based reaction delay and imperfect aim.
- Visible bullet and rocket projectiles share obstacle collision checks.
- Category-specific first-person weapon mesh assemblies.

This remains a procedural Three.js prototype. JavaScript syntax and archive structure were checked; live browser gameplay testing was not performed.
\n\n## Follow-up bug fixes\n- Added the camera to the scene so camera-attached first-person weapon meshes render.\n- Weapon visibility is explicitly enabled during matches and hidden in menus/pause.\n- Added Xbox stick deadzones to prevent controller drift from causing unwanted movement.\n- NPCs now seek opposing targets even without line of sight, while still requiring clear line of sight to shoot.\n- Increased bullet visibility slightly and reduced projectile speed so the thin rectangular projectiles are easier to see.\n