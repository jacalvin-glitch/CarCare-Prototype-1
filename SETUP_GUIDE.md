# CarCare Setup Guide

This guide has been folded into the main [README.md](README.md), which is kept
current. See:

- [Local development](README.md#local-development) — database, API and frontend setup
- [Deployment](README.md#deployment) — Amplify, and deploying the API without CloudFormation
- [Demo users](README.md#demo-users) — accounts and what to test
- [Known issues](README.md#known-issues-and-incomplete-areas)

### Why this file no longer has its own instructions

It described a `USE_API` flag in `frontend/src/config.js` that switched the app
between mock data and the live API. That flag is gone: every page now reads
live data from Supabase through the API, and the API's base URL comes from the
`VITE_API_URL` environment variable instead. Following the old steps would send
you looking for code that no longer exists.
