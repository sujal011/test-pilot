# Blueprint Precision

### 1. Overview & Creative North Star
**Creative North Star: The Technical Architect**
Blueprint Precision is a design system that marries the rigor of engineering with the clarity of high-end editorial layouts. It moves away from the "standard" rounded-everything trend, favoring sharp 4px corners and a restrained, functional aesthetic. It is designed for tools that process information, where clarity is the highest form of luxury. The system breaks the template look through **intentional density** and **monochrome structuralism**, using color only for semantic status or primary calls to action.

### 2. Colors
The palette is rooted in a cold, architectural blue (`#0d69f2`) paired with a high-contrast grayscale.

*   **The "No-Line" Rule:** While the initial layout uses borders for cards, the editorial direction of Blueprint Precision encourages sectioning via background shifts. Use `surface_container_low` (#F4F5F7) against `surface` (#FFFFFF) to define large regions.
*   **Surface Hierarchy:**
    *   **Level 0 (Background):** `#F4F5F7` - The canvas.
    *   **Level 1 (Cards/Header):** `#FFFFFF` - The workspace.
    *   **Level 2 (Hover/Active):** `#E5E7EB` - Interaction feedback.
*   **Signature Textures:** Avoid heavy gradients. Use 10% opacity fills of semantic colors (Success/Error) for status badges to create a "tinted glass" effect without the blur.

### 3. Typography
The system relies exclusively on **Plus Jakarta Sans**, a font that combines geometric shapes with humanist warmth.

*   **Display (1.5rem / 24px):** Bold, tracking -0.02em. Used for primary section headers to establish a firm anchor.
*   **Headline (1.25rem / 20px - 1.125rem / 18px):** Bold. Used for card titles and secondary headers.
*   **Body (0.875rem / 14px):** The workhorse. Medium weight for metadata, regular for long-form.
*   **Label (0.75rem / 12px):** All-caps or bold small caps for table headers and tag indicators.

The typographic rhythm is intentionally tight, reflecting the density of technical documentation while maintaining legibility through generous line-heights in body text.

### 4. Elevation & Depth
Blueprint Precision rejects traditional drop shadows in favor of **Tonal Layering**.

*   **The Layering Principle:** Depth is achieved by placing white surfaces (`surface`) on light gray backgrounds (`background`). 
*   **Ambient Shadows:** If elevation is required for floating elements (like tooltips), use a single, ultra-diffused shadow: `0 4px 6px -1px rgb(0 0 0 / 0.1)`.
*   **The "Ghost Border" Fallback:** A 1px solid border using `outline` (#E5E7EB) is the standard for cards. Upon hover, the border darkens to `outline_variant` (#9CA3AF), signaling tactical engagement.

### 5. Components
*   **Buttons:** Sharp 4px corners. Primary buttons use the seed color with bold text. Ghost buttons use `text-muted` and only show a background on hover.
*   **Cards:** Rigid 4px radius. No shadow. 1px border. Interior padding is a strict 24px (p-6) to ensure data density doesn't feel cluttered.
*   **Status Badges:** Use a "pill" shape (rounded-full) but with a subtle border and 10% background fill to distinguish them from functional buttons.
*   **Tables:** Strict horizontal rules only. No vertical lines. The header row uses a tinted background (`background-light`) to separate meta-data from data.

### 6. Do's and Don'ts
**Do:**
*   Use `4px` (rounded-sm) for almost all containers.
*   Use bold weights for primary information to create a "scan-heavy" hierarchy.
*   Maintain a strict 24px or 40px gap between major sections.

**Don't:**
*   **No Pill Buttons:** Avoid 999px radius for functional buttons; keep them architectural.
*   **No Heavy Shadows:** Do not use Material-style elevation.
*   **No Vibrant Backgrounds:** Keep the canvas neutral; color is reserved for "Action" and "Status" only.