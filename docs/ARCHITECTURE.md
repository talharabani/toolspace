# Toolspace Architecture & Expansion Guide

## Technology Stack
- **Framework**: Next.js 16 (App Router, React 19, TypeScript strict mode)
- **Styling**: Tailwind CSS v4 with centralized CSS custom properties in `src/app/globals.css`
- **Icons**: `lucide-react` mapped through `src/components/ui/ToolIcon.tsx`
- **Validation**: `zod` runtime schemas + custom SSRF/domain allowlist validation in `src/lib/security/url-validator.ts`

## Registry-Driven Expansion (Adding a New Tool)
1. Create an independent feature module under `src/features/tools/<category>/<tool-name>/index.tsx`.
2. Add the module's lazy `dynamic()` import entry to `src/features/tools/ToolModuleLoader.tsx`.
3. Add tool instructions, features, use cases, limitations, and FAQs to `src/content/tools/`.
4. Register the tool in `src/config/tools.registry.ts` with `status: "published"`.

Once registered, the tool automatically appears in:
- Global search (`src/lib/utilities/search.ts`)
- Navigation dropdowns and mobile drawer (`src/config/navigation.ts`)
- Homepage sections & All Tools directory
- Category pages (`/tools/[category]`)
- Individual canonical tool route (`/[toolSlug]`)
- XML sitemap (`src/app/sitemap.ts`)

## Security & Compliance
- All external URLs are validated against platform domain allowlists and private IP ranges are blocked.
- Redirect hops are manually inspected against the domain allowlist.
- Public API routes enforce per-IP sliding-window rate limits (`src/lib/security/rate-limiter.ts`).
- Video tools use official public oEmbed APIs or public MP4 stream inspection without bypassing DRM or authentication.
