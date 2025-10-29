# Design Guidelines: School Management System (Gestion de Scolarité)

## Design Approach

**Selected Approach:** Design System - Material Design  
**Justification:** This is a utility-focused administrative application requiring data-dense displays, efficient workflows, and professional consistency. Material Design provides robust patterns for tables, forms, and data management interfaces that align perfectly with the system's needs.

**Key Design Principles:**
1. **Clarity First** - Information hierarchy that makes complex data immediately scannable
2. **Efficient Workflows** - Minimize clicks and cognitive load for frequent administrative tasks
3. **Professional Consistency** - Maintain trust through predictable, stable interface patterns
4. **Data-Centric Design** - Tables and forms are the primary interface elements

---

## Typography

**Font Family:** 
- Primary: Roboto (400, 500, 700 weights)
- Monospace: Roboto Mono (for CNE, CIN codes)

**Type Scale:**
- Page Headers: 32px / font-bold
- Section Headers: 24px / font-medium  
- Subsection Headers: 20px / font-medium
- Body Text: 16px / font-normal
- Table Headers: 14px / font-medium / uppercase / letter-spacing-wide
- Table Data: 14px / font-normal
- Labels: 14px / font-medium
- Helper Text: 12px / font-normal

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16  
Use consistently: p-4, m-8, gap-6, space-y-4

**Page Structure:**
- All pages follow consistent container pattern: max-w-7xl mx-auto px-8 py-6
- No hero sections - this is an administrative tool
- Each page starts with: Page Title (h1) → Action Bar → Main Content Area

**Grid System:**
- Filter bars: flex with gap-4 items
- Data tables: full-width with horizontal scroll on overflow
- Detail pages: 2-column grid (col-span-8 for main info, col-span-4 for sidebar) on desktop, stack on mobile
- Forms: single column max-w-2xl for optimal readability

---

## Component Library

### Navigation
**Top Navigation Bar:**
- Fixed header with logo (left), main navigation links (center), user profile (right)
- Height: h-16
- Active page indicator: bottom border accent color
- Links: Students | Retraits | Attestations | Export

### Data Tables
**Primary Table Component:**
- Striped rows for readability (alternate background)
- Sticky header row
- Column headers: bold, uppercase, with sort icons
- Row height: h-14 for comfortable touch targets
- Action column (right-aligned): Icon buttons in a flex container gap-2
- Hover state on rows
- Pagination footer: Items per page selector + page navigation

**Filter Bar (above tables):**
- Grouped input fields in flex container gap-4
- Dropdowns for categorical filters (Parcours, Année)
- Search input with icon for text-based filters (CNE, Name, CIN)
- Clear filters button (text button, right-aligned)
- Background card with subtle border

### Forms & Inputs
**Form Layout:**
- Grid layout with gap-6
- Labels above inputs, helper text below
- Required field indicator (asterisk)
- Input height: h-12 for text inputs
- Full-width inputs within their grid column

**Input Types:**
- Text inputs: border, rounded corners, focus state with accent color
- Dropdowns: chevron icon, border matching text inputs
- Date pickers: calendar icon, border style
- Checkboxes: larger touch targets (w-5 h-5) with label spacing
- File upload: Dashed border dropzone with upload icon and "Click or drag" text

### Cards
**Information Cards (Detail Page):**
- Border with subtle shadow
- Padding: p-6
- Rounded corners
- Section header inside card
- Grid layout for key-value pairs: 2 columns on desktop, 1 on mobile

**Stats Cards (Dashboard elements):**
- Compact cards with icon, number, label
- Grid of 4 cards: grid-cols-4 gap-4

### Buttons
**Primary Action:** Filled background, white text, h-10, px-6, font-medium
**Secondary Action:** Border only, h-10, px-6, font-medium  
**Tertiary/Text Button:** No border, h-10, px-4, font-medium
**Icon Buttons:** w-10 h-10, circular or square with rounded corners
**Danger Action:** Red variant for retire/delete actions

**Button Groups:** gap-4 in flex container, primary action always rightmost

### Modals & Dialogs
**Structure:**
- Max width: max-w-2xl
- Padding: p-6
- Header with title + close icon
- Content area with scrollable overflow if needed
- Footer with action buttons (right-aligned)

**Confirmation Dialogs:**
- Smaller width: max-w-md
- Warning icon for destructive actions
- Clear question text
- Two-button footer: Cancel (secondary) + Confirm (primary/danger)

### Status Indicators
**Badges:**
- Rounded full pills: px-3 py-1, text-xs font-medium
- Active student: green background
- Retired student: gray background
- Attestation type indicators: blue background

### Tables - Advanced Features
**Selection Column:**
- Leftmost column with checkboxes
- Header checkbox for "Select All"
- Selected row: highlighted background

**Action Column:**
- Rightmost column, sticky on horizontal scroll
- Icon buttons: View (eye icon), Edit (pencil icon), Retire (x-circle icon)
- Tooltip on hover for clarity

### Attestation History Table
**Embedded in Detail Page:**
- Smaller, compact table
- Columns: Type | Generated Date | Generated By | Download Count
- Download icon button in rightmost column

### Export Configuration
**Column Selector:**
- Two-column grid of checkboxes
- "Select All" / "Deselect All" toggle at top
- Grouped by category (Personal Info, Academic Info, Administrative)
- Visual separator between groups

---

## Page-Specific Layouts

### Main Students Page
1. Page header with title "Gestion des Étudiants" + "Import Excel" button (primary)
2. Filter bar card (described above)
3. Results count text: "Showing X students"
4. Students table (full features)
5. Pagination footer

### Student Detail Page
1. Breadcrumb: Students > [Student Name]
2. Two-column layout:
   - Left column (col-span-8): Personal info card + Academic info card (stacked, space-y-6)
   - Right column (col-span-4): Actions card (Generate attestations buttons) + Attestation history card
3. Retire button (danger, bottom of left column)

### Retraits Page
1. Page header with title "Étudiants Retirés" + "Export to Excel" button
2. Simple table: CNE | Name | Filière | Retirement Date | Reason
3. No filter bar needed (optional simple search)

### Attestations Batch Page
1. Page header "Génération d'Attestations en Lot"
2. Filter bar (Parcours, Année dropdowns)
3. Attestation type selector (radio buttons: Inscription / Scolarité)
4. Student selection table with checkboxes
5. Footer bar (sticky): "X students selected" + "Generate Attestations" button (primary, large)

### Custom Export Page
1. Page header "Export Personnalisé"
2. Two-section layout:
   - Top section: Filter configuration card
   - Bottom section: Column selector card
3. "Generate Excel" button (primary, large, centered below sections)

---

## Responsive Behavior

**Breakpoints:**
- Mobile: < 768px (stack all columns, simplify tables to cards)
- Tablet: 768px - 1024px (reduce table columns, 1-column forms)
- Desktop: > 1024px (full layout as described)

**Mobile Adaptations:**
- Tables convert to card view with key information
- Filter bar stacks vertically
- Navigation collapses to hamburger menu
- Detail page becomes single column
- Reduce padding: px-4 instead of px-8

---

## Images

**No hero images required** - This is a data-focused administrative tool.

**Logo/Branding:**
- School logo in top navigation bar (h-10)
- Favicon with school initials

**Iconography:**
- Use Material Icons throughout (via CDN)
- Icons in buttons: h-5 w-5
- Icons in navigation: h-6 w-6
- Status/action icons in tables: h-5 w-5

---

## Animations

**Minimal, functional animations only:**
- Table row hover: subtle background transition
- Modal fade-in/out
- Button hover: subtle scale or shadow transition
- Dropdown open/close: smooth height transition
- Loading spinners for async operations

**No decorative animations** - focus on performance and clarity.