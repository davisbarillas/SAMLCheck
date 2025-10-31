# SSO Metadata Validator - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Enterprise SaaS)
**Justification:** This is a utility-focused security validation tool requiring clarity, trust, and efficient information display. Drawing inspiration from enterprise platforms like Stripe, Linear, and Auth0 that balance professional aesthetics with functional excellence.

**Key Design Principles:**
1. **Clarity First** - Validation results must be instantly scannable
2. **Security Trust** - Visual design reinforces data safety messaging
3. **Progressive Disclosure** - Show critical info first, details on demand
4. **Professional Restraint** - Avoid unnecessary embellishment

---

## Typography System

**Primary Font:** Inter (Google Fonts) - clean, readable, professional
**Secondary Font:** JetBrains Mono (Google Fonts) - for XML/code snippets and technical data

**Hierarchy:**
- **Page Titles:** text-4xl md:text-5xl, font-bold, tracking-tight
- **Section Headers:** text-2xl md:text-3xl, font-semibold
- **Verdict Display:** text-6xl md:text-7xl, font-black, uppercase, tracking-wide
- **Subsection Titles:** text-xl, font-semibold
- **Body Text:** text-base, font-normal, leading-relaxed
- **Labels/Metadata:** text-sm, font-medium, uppercase tracking-wide
- **Technical Data (URLs, IDs):** font-mono, text-sm, break-all
- **Helper Text:** text-sm, font-normal

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Micro spacing (within components): p-2, gap-2
- Standard spacing (between elements): p-4, gap-4, mb-6
- Section spacing: py-8, py-12, gap-8
- Major sections: py-16

**Container Strategy:**
- Max-width: max-w-4xl (optimal for form and results readability)
- Centered: mx-auto
- Horizontal padding: px-4 md:px-6 lg:px-8

---

## Component Library

### 1. Upload Page Components

**Hero Section:**
- Container: max-w-4xl mx-auto, py-16 md:py-24
- Title + subtitle stack with text-center
- Security badge/notice prominently displayed below title
- Compact, focused - no sprawling hero

**Security Notice Badge:**
- Inline-flex items with icon + text
- Border with slight rounding (rounded-lg)
- Padding: px-4 py-2
- Icon: shield or lock (Heroicons)
- Text: text-sm font-medium

**Upload Area:**
- Two-tab interface or side-by-side cards:
  - **Tab 1: File Upload** 
    - Dashed border drag-drop zone
    - min-h-48
    - Large upload icon (cloud-arrow-up)
    - "Drop file here or click to browse"
    - Accepted formats shown below
  - **Tab 2: Paste XML**
    - Full-width textarea
    - min-h-64
    - Monospace font
    - Placeholder text with example EntityDescriptor opening tag

**Primary Action Button:**
- Large and prominent: px-8 py-4
- Font: text-lg font-semibold
- Full-width on mobile, auto on desktop
- Icon: check or arrow-right

### 2. Results Page Components

**Verdict Banner:**
- Full-width section with strong visual weight
- Height: py-12 md:py-16
- Centered content
- Status icon (large, 24-32 size): check-circle, exclamation-triangle, x-circle
- Verdict text: text-6xl md:text-7xl font-black uppercase
- One-line summary below in text-xl

**Results Grid:**
- Two-column layout on desktop (lg:grid-cols-2)
- Single column mobile
- gap-6

**Info Cards:**
- Border with rounded corners (rounded-lg border)
- Padding: p-6
- Each card has:
  - Header: icon + label (text-sm uppercase tracking-wide font-medium)
  - Content: text-base or font-mono for technical values
  - Visual hierarchy through font-weight and size

**Findings List (Warnings/Failures):**
- Bordered container with rounded-lg
- Each finding: flex items with status icon + message
- Padding between items: space-y-3
- Icons: x-circle for fails, exclamation-triangle for warnings

**Details Section:**
- Structured as definition list (dl/dt/dd pattern)
- Labels: text-sm font-medium uppercase tracking-wide
- Values: text-base, font-mono for URLs/IDs
- Spacing: space-y-4

**Certificate Info Card:**
- Special treatment with distinct border
- Display expiration dates prominently
- Include validity indicator (icon + text)

**Pro Feature Stub:**
- Bordered card with rounded-lg
- Icon: document-text or sparkles
- "Download PDF Report (Pro)" heading
- "Coming Soon" badge (text-xs uppercase tracking-wider)
- Email collection form when clicked (modal or inline expansion)
- Padding: p-6

### 3. Shared Components

**Navigation/Header:**
- Minimal top bar
- Logo/title left-aligned (text-xl font-bold)
- Future: API link right-aligned (text-sm)
- Border bottom
- Padding: px-4 md:px-6 py-4

**Footer:**
- Centered text
- Text: text-sm
- Message: "Processed locally, no data stored"
- Padding: py-8

**Modal (Email Collection):**
- Overlay with backdrop blur
- Centered card: max-w-md
- Rounded: rounded-xl
- Padding: p-8
- Form: email input + submit button
- Close button (top-right corner)

---

## Page-Specific Layouts

### Index Page (Upload):
1. Header (minimal)
2. Hero section with title + security notice (py-16)
3. Upload interface (max-w-4xl mx-auto)
4. Footer

**Vertical flow:** Compact, focused, no unnecessary sections

### Results Page:
1. Header
2. Verdict banner (full-width with inner max-w-4xl)
3. Findings section if warnings/fails exist (max-w-4xl mx-auto, py-8)
4. Details grid (max-w-4xl mx-auto, py-8)
5. Pro feature card (max-w-4xl mx-auto, py-8)
6. Footer

**Structure:** Clear sections with breathing room, never cramped

---

## Interaction Patterns

**File Upload Zone:**
- Hover: subtle transform (scale-101) and border emphasis
- Drag-over: stronger border and slight background shift
- Uploaded state: show filename + size with remove button

**Form Validation:**
- Real-time feedback for email input
- Error states: border emphasis + helper text below
- Success states: check icon inline

**Results Navigation:**
- Smooth scroll to sections if long results
- Sticky verdict banner on scroll (optional)

**Animations:** Minimal - only subtle fades and micro-interactions
- Page transitions: simple fade
- Card hover: subtle lift (shadow increase)
- No distracting motion

---

## Icon Library

**Selected:** Heroicons (via CDN)

**Key Icons:**
- shield-check (security)
- cloud-arrow-up (upload)
- check-circle (pass)
- exclamation-triangle (warn)
- x-circle (fail)
- document-text (PDF/report)
- sparkles (pro features)
- key (API future)

---

## Images

**No hero images required** - this is a utility tool where clarity trumps visual storytelling. The upload interface and results display are the primary visual elements.

If future marketing materials are needed, consider:
- Abstract security-themed illustrations (shield, lock, validation checkmarks)
- Diagram showing data flow (upload → validation → results)
- Screenshot mockups showing validation in action

Place these only in future marketing/about pages, not in the core tool interface.