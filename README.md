# NexBridge EduOS

EduOS is a school and campus management frontend. The homepage is a scroll-led campus walkthrough; use the chapter buttons to jump straight to a scene. The old cinematic preview link forwards to the homepage.

## Run locally

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5174/. To run a local production preview instead:

```sh
npm run build
npm start
```

The production build is a static export in `out/`. Stop the development server before starting the local production server on the same port.

## Demo routes

- `/school-admin/`: sample school administration modules and manual attendance
- `/super-admin/`: sample platform operations
- `/workspace/`: sample class register
- `/sign-in/` and `/sign-up/`: interface previews only

All records are fictional. Authentication, Google sign-in, account creation, and SMS are not connected to a live backend.

The walkthrough is scroll-controlled using GSAP, with photographic assets and Three.js camera projection. It does not play on load. Reduced motion keeps a stationary opening image and preserves the module information and links.

### Windows compiler fallback

If Windows blocks the native Next.js compiler, use the WebAssembly compiler from the installed dependencies. In PowerShell:

```powershell
$env:NEXT_TEST_WASM_DIR = (Resolve-Path 'node_modules/@next/swc-wasm-nodejs').Path
npm.cmd run build
```

This uses the local package without changing Windows security policy.
