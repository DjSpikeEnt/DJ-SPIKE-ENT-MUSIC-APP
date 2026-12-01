# DJ SPIKE ENT MUSIC APP

A mobile-first starter PWA for the DJ SPIKE ENT music experience. This is a separate project from the booking website.

## Included in this first version
- Premium black, red and gold visual direction
- Responsive mobile layout
- Music, video and photo sections ready for content
- Floating player controls (the library is intentionally empty until media URLs are connected)
- Social links and booking website link
- Basic installable PWA manifest and service worker

## Deploy
This is a static site. Upload the contents of this folder to the root of the GitHub repository, or connect the repository to Netlify with the publish directory set to `/` and no build command.

## Cloudflare R2 safety
The bucket can store media, but do not put R2 access keys, secret keys, or account tokens in browser JavaScript or GitHub. For private uploads and protected media, use a Cloudflare Worker (or another server-side API) with credentials stored as server-side secrets. We will configure that separately before enabling uploads or public playback.

## Next steps
1. Upload these files to `DJ-SPIKE-ENT-MUSIC-APP`.
2. Deploy a preview and test it on iPhone.
3. Configure R2 delivery and a secure upload endpoint.
4. Add real track, video and photo metadata and connect the player/gallery.
