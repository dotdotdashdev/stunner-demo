## Static Deploy (S3 + CloudFront)

This app produces a static `dist/` bundle and can be hosted from an S3 bucket behind CloudFront.

1. Use Node.js 24 and install from npm after the Stunner version in `package.json` is published. Build the production bundle.

```powershell
npm install
npm run build
```

2. Upload the `dist/` output to S3:

```powershell
aws s3 sync dist/ s3://<your-bucket-name>/ --delete
```

3. Configure CloudFront:

- Default root object: `index.html`
- SPA fallback: route 403/404 errors to `/index.html` (HTTP 200)
- Enable compression

4. Set cache policy (recommended):

- `index.html`: `Cache-Control: no-cache, no-store, must-revalidate`
- `assets/*` and other hashed static files: `Cache-Control: public, max-age=31536000, immutable`

5. Invalidate CloudFront after deploy (important for SPA runtime consistency):

```powershell
aws cloudfront create-invalidation --distribution-id <your-distribution-id> --paths "/*"
```

If you use AWS CLI for cache headers, upload HTML and hashed assets separately so they can use different cache settings.

## Troubleshooting

- Error: `Cannot read properties of null (reading 'useState')`
	- Usually indicates multiple React module instances made it into the bundle.
	- Run `npm ls react react-dom` to check the installed React tree. Rebuild from a clean checkout, re-upload `dist/`, and invalidate CloudFront.
