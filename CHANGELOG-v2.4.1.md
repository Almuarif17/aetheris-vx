# Aetheris VX v2.4.1 — Performance & Playback Usability Follow-Up

This is a **source-only delta patch** for the existing v2.4.0 repository. It does not include a Windows installer. After merging, GitHub Actions can build and publish v2.4.1; existing users receive the usual differential update rather than manually downloading the full setup file.

## Performance-focused changes

- Use one shared muted preview `<video>` instance, releasing its source and GPU decoder on exit. Auto-preview rotates through visible cards with one active decoder at a time; hover-only and static modes remain available per section.
- Render a large library in progressive chunks and delegate card events instead of attaching many handlers.
- Use bounded concurrent async directory scanning, async media metadata, async file copy/move/recording writes, cached media-range sizes, and `setNoDelay` on the local stream server.
- Run the zero-dependency MP4 subtitle sample parser in a worker so it cannot block the Electron main process.
- Use binary-search subtitle cue lookup and compositor-based timeline transforms; don't update timecode/progress DOM while the playback HUD is hidden.
- Keep video on native OS audio while volume is at or below 100% with flat EQ. Attach the Web Audio DSP graph only when the user needs EQ, Night Mode, or >100% boost.
- Add a selectable Windows ANGLE backend (Auto, OpenGL, D3D11on12, Software) for driver-specific stalls.

## Requested playback and library fixes

- Restore advanced subtitle styling and add direct manipulation: one-finger drag to move captions, two-finger pinch to resize. Subtitle tracks stay attached per video; Add/Replace choice and multi-track checkboxes remain available.
- Record the last actually playing episode during auto-next and persist the last item per folder, so Quick Play resumes the episode/time that was last watched.
- Restore motion previews in Grid mode without allocating a decoder to every card.
- Make the Sonic Music stage and its queue controls non-draggable/clickable; hide/show the queue drawer reliably.
- Add async file metadata probing (resolution, duration, codecs, channels, bitrate) to the extensive file-info view.
- Make GitHub profile links open in the system browser and populate the creator page from the public GitHub repositories API.
- Keep the `.avxv` Vault disclosure explicit: it uses reversible header obfuscation, **not cryptographic encryption**, and must not be used for sensitive files.

## Release

1. Merge the patch onto the repository's v2.4.0 source.
2. Run `npm ci` and smoke-test `npm run preview` / `npm start`.
3. Push the updated source to `main`, then push the `v2.4.1` tag.
4. The existing GitHub Actions workflow builds and attaches the setup EXE, `.blockmap`, and `latest.yml` automatically. Do not manually send users a full installer; they can update via the in-app updater.
