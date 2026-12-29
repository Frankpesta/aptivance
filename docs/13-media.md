# Video and files

Covers FR-CRS-3, FR-CRS-4, FR-PLAN-4 and NFR-5.

Everything goes through `convex/lib/media.ts`, so a provider can be swapped in one file.

```ts
export interface MediaProvider {
  createVideoUpload(input: { maxDurationSeconds: number }): Promise<{ uploadUrl: string; providerId: string }>;
  signPlayback(input: { providerId: string; expiresAt: number }): Promise<{ playbackUrl: string }>;
  deleteVideo(input: { providerId: string }): Promise<void>;
}
```

## Video

Cloudflare Stream, chosen because it changes quality with the student's connection. Compare its current price with Mux before Phase 2, using a real estimate: hours of lessons and expected hours watched each month.

**Upload**

1. The admin picks a file. `requestVideoUpload` creates a one-time upload address and a `videos` row marked `uploading`.
2. The browser uploads straight to Stream in chunks that can resume. Nothing passes through Convex or Vercel.
3. Stream's webhook, with its signature checked, sets `ready` or `failed` and the length.
4. A lesson cannot be published until its video is `ready`.

Set every video to **require signed URLs** and limit playback to the site's own domains.

**Playback**

1. `playbackToken` checks enrolment and that the module is open.
2. It returns a link that works for 2 hours. The player asks for a new one at 90 minutes.
3. The player saves the position every 15 seconds and on pause.

Give the player captions, speeds from 0.75 to 2, a quality choice with a "Use less data" setting, and full keyboard control.

**Be honest with Florence about copying.** Signed links stop sharing and casual downloading. Nothing stops a paying student from recording their screen. Showing the student's email faintly over the video discourages it. Offer that as an extra if she raises it.

## Files

Cloudflare R2, private bucket, through `@convex-dev/r2`. Convex's own file storage gives addresses that work for anyone who has them, so do not use it for paid material.

| Folder | Holds | Who can get a link |
|---|---|---|
| `materials/` | Course files | Enrolled students, module open |
| `submissions/` | Student work | That student and admins |
| `certificates/` | PDFs | That student and admins |
| `covers/`, `site/` | Public pictures | Anyone, through Next.js image resizing |

**Links**

- `materialUrl({ materialId, intent })` where `intent` is `view` or `download`.
- `download` needs both `material.downloadable` and the enrolment's `downloads`. It is sent with `Content-Disposition: attachment` and the original name.
- `view` is `inline`, lasts 5 minutes, and is shown in a page viewer with no download button.
- The answer never includes the storage key.

"View only" removes the button and shortens the link. A determined student can still save what their browser has shown them. Say so in the admin hint: "Students can read this but get no download button."

**Uploads**

- Check type and size in the browser, for speed. Check again on the server after upload, by reading the file's first bytes. Do not trust the name or the type the browser sent.
- Make the storage name on the server from random characters. Keep the original name only as text.
- Limits: 25 MB for student work, 100 MB for course files, 5 MB for pictures.
- Never show an uploaded HTML or SVG file in the page. They are not on the allowed list.
- Student files are opened by admins. Always send them as downloads, except PDF and pictures.

## Clean-up

Every upload address we hand out is recorded in `uploads`, and saving the file marks it attached. A daily job deletes uploads that were never attached to anything after 24 hours, and videos whose `detachedAt` is more than 30 days ago. The 30 days give time to undo a mistake.
