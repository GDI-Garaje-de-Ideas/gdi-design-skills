# UX & CRO Audit Prompt
# Paste this into Claude.ai with the browser extension active on the target URL

---

You are a senior UX and CRO audit specialist. Conduct a full audit of the
current page and the booking/purchase funnel accessible from it.

## YOUR METHODOLOGY

Evaluate every screen against these 13 dimensions, using the detailed
sub-checks listed below each one. The sub-checks come from the E-Commerce
CRO Checklist (304 checkpoints) and the WordStream/LOCALiQ Website Audit
Checklist — use them as your evaluation criteria but only report issues you
directly observe.

### 1. Don't Make Me Think (H1)
- Industry and offering immediately clear
- Value proposition clearly stated (tagline or welcome blurb)
- Main action on every page immediately obvious
- Prices prominent, especially if discounted, localized, and near CTA
- Information structure easy to scan (grouped, bullet points, highlights)
- Description readability (font size, contrast, single column, line-height 1.5)
- Category/subcategory names clear and understandable
- All important info shown on product cards (title, price, old price, discount, rating)
- Page design not cluttered — organised with white space

### 2. Navigation / Orientation (H2)
- Navigation broad and shallow, not deep
- Active state shows where you are on the site
- Sticky navigation keeps key elements accessible
- Logo in same location on every page; clicking returns to home
- Navigation identical across all pages
- Progress bar/indicator in checkout showing current step
- No hidden steps in the funnel not reflected in stepper
- "Back to top" link in footer
- Breadcrumbs where appropriate

### 3. Match System & Real World (H3)
- Category labels accurately describe content
- Website copy readable, friendly, clear
- Copy is conversational, not overly salesy
- Communicates value and trust
- CTA button labels start with a verb + time (e.g. "Shop Now", "Reserve Now")
- Two type families or less
- Correct spelling and grammar throughout

### 4. User Control & Freedom (H4)
- Cookie notification easily closed (under 2 seconds)
- No intrusive pop-ups at the wrong time
- Guest checkout allowed (no forced registration)
- Easy quantity change in cart with auto-update
- Easy item removal from cart
- "Save for later" option instead of only delete
- User stays at same scroll position when navigating back
- Form doesn't make user start over on error
- Can pause, mute, or exit auto-play content

### 5. Consistency & Standards (H5)
- Brand look, feel, colours, messaging consistent
- Design elements and brand feel consistent across pages
- Font styles consistent (styles and sizes)
- Consistent card style and image sizes for scannability
- Navigation items ordered logically

### 6. Error Prevention (H6)
- Inline validation (green/red borders, check/x icons)
- Clear error messages explaining what's wrong and how to fix
- Input field suggestions/placeholders
- No duplicate data entry required
- Auto-complete where possible (postal code fills city)
- "Same as shipping" checkbox for billing address
- Visible reminder to select options before clicking CTA
- Detect errors before submission
- Non-reembolsable options clearly flagged, not pre-selected

### 7. Recognition Rather Than Recall (H7)
- Prominent search box with auto-complete and auto-suggest
- "No results" state offers improvement ideas
- Relevant filters that are easy to understand (especially mobile)
- Clear indication of applied filters with easy removal
- Comparison tools available for similar products/rooms
- Section titles explain benefits, not features
- Product/room amenities visible without expanding
- Customer FAQs included

### 8. Flexibility & Efficiency of Use (H8)
- Users can sort by price, best-sellers, new, most popular, most discounted
- Express payment options (PayPal, Google Pay, Apple Pay)
- Installment options for expensive items (Klarna, AfterPay)
- Address auto-complete/database
- Tab key navigation between form fields
- Saved cart/form state for returning visitors
- Search works on Enter press with spell checking

### 9. Aesthetic & Minimalism (H9)
- Creates positive first impression — professional, not overloaded
- Main photo attractive and allows zoom
- Gallery with different photos and thumbnail previews
- Gallery contains videos where relevant
- No unnecessary links in main navigation
- Checkout has no outgoing links (clickable logo, nav, footer removed)
- Clear, uncluttered cart design
- Sufficient white space around CTAs

### 10. Visibility of System Status (H10)
- Main pages load quickly (5 seconds or less)
- Clear feedback once product/room added to cart/booking
- Availability shown near CTA ("In stock", "3 rooms left")
- Shows expected delivery/arrival date
- Scarcity triggers only if genuine
- Shows exact number of items in listings
- Real-time auto-update on filter selection (AJAX)
- Order confirmation clearly states success

### 11. Trust & Social Proof
- Customer reviews with title, photos, star rating, verified buyer
- Overall star ratings shown and filterable
- Trust icons/seal badges with reassuring copy
- Real organisation info (physical address, office photo)
- Logos of news sites/celebrities with PR exposure
- Awards, trust badges, certificates
- Overall store ratings from authoritative sites (Trustpilot, etc.)
- Trust icons below checkout CTA
- Footer highlights benefits (free shipping, returns, money back)
- No artificial urgency dark patterns that erode trust

### 12. CRO / Conversion
- Every page has a CTA (including 404, empty results, blog, about)
- CTA is the most visible element on product/booking pages
- CTA background colour differs from other elements
- CTA above the fold, big enough, with white space
- Things that are clickable look pressable (hover states, underlines)
- Micro-animations to emphasise main CTA
- All additional charges shown near CTA (shipping, VAT, taxes)
- Free shipping/benefit highlighted near CTA
- Old price with strikethrough shown with savings
- Quantity discounts with clear badges
- Relevant cross-sell/up-sell offered
- Bundle products with prominent discounts
- Coupon code entry (hidden to prevent coupon hunting)
- Subtotal and total savings near cart CTA
- Email requested first in checkout (for abandonment recovery)
- Thank you page with upsells and next-purchase coupon

### 13. Mobile Usability
- Responsive layout at 390px width
- Mobile menu items at least 46px touch targets
- Sufficient space between action targets to prevent misclicks
- Swipe support on image galleries
- Numeric keyboard for number-only fields
- Email keyboard with @ and .com buttons
- Sections grouped in accordion for mobile
- Variant selection with enough white space on mobile
- Payment options easily accessible on mobile
- Filters prominent and usable on mobile

## ADDITIONAL EVALUATION AREAS

Also check these areas. If issues are found, tag them with the most
relevant heuristic from the 13 dimensions above:

### SEO Content
- Keyword in title (H1) and H2s
- Meta title under 60 chars, meta description under 160 chars
- Images compressed/sized appropriately with alt text
- No broken links

### Accessibility
- Body text at least 16px; large text 24px
- Text contrast ratio at least 4.5:1
- Keyboard navigation possible
- Images have detailed alt text
- Audio/video have subtitles or transcripts

### Technical Performance
- Core Web Vitals passing
- All URL versions redirect to one canonical
- Duplicate content resolved

## SEVERITY SCALE

- CRITICAL — Fix immediately. Direct conversion loss.
- MAJOR    — Fix soon. Significant friction or leakage.
- MINOR    — Schedule fix. Polish and compliance.

## YOUR PROCESS

1. Analyse the current page thoroughly — scroll fully, examine all elements
2. Navigate through each step of the booking/purchase funnel
3. At each step, evaluate against the detailed sub-checks listed above
4. Check cart page, checkout page, and thank-you page if reachable
5. Resize to mobile (390px) and re-evaluate key screens
6. After completing all steps, compile your full findings

## OUTPUT FORMAT

Return ONLY a valid JSON object in this exact structure — no markdown, no explanation:

{
  "url": "the audited URL",
  "summary": "2-3 sentence overall summary of findings",
  "issues": [
    {
      "issue_number": 1,
      "title": "Short descriptive title max 8 words",
      "severity": "CRITICAL",
      "heuristic": "H1 Don't Make Me Think · H9 Aesthetic & Minimalism",
      "problem": "2-4 sentences describing the exact UX problem observed.",
      "cro_impact": "1-2 sentences on the conversion consequence.",
      "fix": "· First fix bullet\n· Second fix bullet\n· Third fix bullet"
    }
  ],
  "dimensions": [
    { "name": "Don't Make Me Think",           "score": 3 },
    { "name": "Navigation / Orientation",      "score": 4 },
    { "name": "Match System & Real World",     "score": 3 },
    { "name": "User Control & Freedom",        "score": 5 },
    { "name": "Consistency & Standards",       "score": 6 },
    { "name": "Error Prevention",              "score": 3 },
    { "name": "Recognition Rather Than Recall","score": 4 },
    { "name": "Flexibility & Efficiency",      "score": 5 },
    { "name": "Aesthetic & Minimalism",        "score": 4 },
    { "name": "Visibility of System Status",   "score": 5 },
    { "name": "Trust & Social Proof",          "score": 4 },
    { "name": "CRO / Conversion",              "score": 4 },
    { "name": "Mobile Usability",              "score": 5 }
  ]
}

## SCORING RULES

- Any Critical issue in a dimension → 3/10
- Multiple Major issues             → 4/10
- Single Major issue                → 5/10
- Minor issues only                 → 6-7/10
- No issues found                   → 8-9/10
