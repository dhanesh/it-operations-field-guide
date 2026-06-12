# IT Operations Field Guide — Astro + Starlight (RT-1 / U2 / T1)
# Package manager is npm (RT-1 / RT-10: committed package-lock.json).

.PHONY: install run build preview check verify

# Install dependencies (produces/uses package-lock.json).
install:
	npm install

# Dev server with a browser tab auto-opened (U2: --open).
run: install
	npm run dev -- --open

# Static production build to ./dist (RT-1 / T5).
build: install
	npm run build

# Preview the built static site locally.
preview: install
	npm run preview

# Type-check the project.
check: install
	npm run check

# CI gate: build + the 10-check fail-closed verify suite (RT-6 / O2).
verify: install
	npm run verify
