# Changelog

All notable changes to FeedLog will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Until FeedLog reaches `1.0.0`, minor versions (`0.x.0`) may contain breaking
changes; patch versions (`0.x.y`) will not.

## [Unreleased]

## [0.5.1] - 2026-12-23

### Security

- Pin local and Docker installs to pnpm 12.30.1 for GHSA-jg5c-8mvg-5wph (SCS-1).

## [0.1.0] - 2026-04-27

Initial public release.

### Added

- Feedback boards with voting, comments, and Markdown discussions.
- Public roadmap with drag-and-drop reordering.
- Changelog publishing with AI-drafted style presets.
- Similar-idea detection via OpenAI embeddings; admin merge / unmerge.
- better-auth: email/password, Google OAuth, GitHub OAuth, admin role.
- Three deploy targets: Cloudflare Workers, Vercel, Docker (multi-arch).

[Unreleased]: https://github.com/linkcraftstudio/feedlog/compare/v0.1.0...HEAD
[0.5.1]: https://github.com/Three-Things-Media/sourceclip-support/releases/tag/v0.5.1
[0.1.0]: https://github.com/linkcraftstudio/feedlog/releases/tag/v0.1.0
