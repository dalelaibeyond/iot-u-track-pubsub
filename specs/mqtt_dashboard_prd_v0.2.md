# Product Requirements Document (PRD) - v0.2

## Project Name
MQTT Dashboard

## Version
v0.2

## Author
Zhenyi Lai

## Date
2026-02-21

---

# 1. Overview

## 1.1 Purpose
Enhance the MQTT Dashboard v0.1 with a dark/light mode toggle feature to improve user experience and accessibility. This version focuses on visual customization while maintaining all existing v0.1 functionality.

## 1.2 Context
v0.2 builds upon the solid foundation of v0.1, which provides core MQTT functionality (connection, subscription, publishing, and logging). v0.2 introduces theme switching to accommodate different user preferences and working environments.

---

# 2. Goals

## 2.1 Primary Goals

- Add a toggle button to switch between light and dark themes
- Display sun icon for light mode and moon icon for dark mode
- Position the theme toggle in the top-right corner of the application
- Persist user's theme preference across browser sessions
- Ensure smooth transitions between themes
- Maintain full functionality in both themes

## 2.2 Secondary Goals

- Ensure accessibility compliance (WCAG AA contrast ratios)
- Provide visual feedback when theme changes
- Optimize theme switching performance
- Ensure responsive design works in both themes
- Document theme customization for future extensions

---

# 3. Non-Goals (v0.2)

The following features are NOT included in v0.2:

- Custom color schemes beyond light/dark
- Theme editor or color picker
- Multiple theme options (e.g., blue theme, green theme)
- System preference detection (auto theme)
- Theme marketplace or plugins
- Per-component theme customization

---

# 4. Target Users

## 4.1 Primary Users

- IoT developers working extended hours
- QA engineers monitoring systems overnight
- Backend engineers debugging in low-light environments
- System integrators working in various lighting conditions

## 4.2 Use Cases

- Switch to dark mode during night work sessions to reduce eye strain
- Switch to light mode during daytime for better visibility
- Maintain theme preference across multiple browser sessions
- Toggle theme based on ambient lighting conditions
- Improve readability in different work environments

---

# 5. User Interface Design

## 5.1 Theme Toggle Component

### 5.1.1 Position and Layout

```
+----------------------------------------------------------+
|  MQTT Dashboard                    [☀/☾]  ← Theme Toggle |
+----------------------------------------------------------+
|                                                          |
|  Left Panel           |  Right Panel                      |
|  (Control Panel)     |  (Log Panel)                     |
|                      |                                   |
+----------------------------------------------------------+
```

**Placement:**
- Top-right corner of the application
- Fixed position or absolute positioning
- Outside the main two-panel layout
- Visible at all times (not scrollable)

### 5.1.2 Visual Design

**Light Mode (Default):**
- Toggle button displays: ☀ (sun icon)
- Button background: Light gray or white
- Button border: Subtle border matching theme
- Hover effect: Slight darkening
- Active state: Not applicable (toggle only)

**Dark Mode:**
- Toggle button displays: ☾ (moon icon)
- Button background: Dark gray or black
- Button border: Subtle border matching theme
- Hover effect: Slight lightening
- Active state: Not applicable (toggle only)

**Icon Specifications:**
- Use Unicode characters or SVG icons
- Size: 20-24px
- Color: High contrast against button background
- Centered within button

### 5.1.3 Button Behavior

**Default State:**
- Light mode active by default
- Sun icon displayed
- No animation on initial load

**Click Action:**
- Toggle between light and dark themes
- Update icon immediately (sun ↔ moon)
- Apply CSS transition to entire application
- Save preference to localStorage

**Hover State:**
- Subtle background color change
- Cursor pointer
- Optional: Scale icon slightly (1.05x)

**Active/Pressed State:**
- Slight button press effect (scale down to 0.95x)
- Immediate theme switch

---

# 6. Functional Requirements

## 6.1 Theme Toggle Functionality

### 6.1.1 Theme Switching

**Requirements:**

1. User can click the theme toggle button to switch themes
2. Theme switch occurs immediately on click
3. Icon updates to reflect current theme (sun for light, moon for dark)
4. Entire application UI updates to new theme
5. Smooth transition animation (300-500ms duration)
6. No functionality is lost during theme switch
7. All components render correctly in both themes

**Behavior:**

```
User clicks toggle → Check current theme → Switch to opposite theme → 
Update icon → Apply CSS transition → Save to localStorage
```

### 6.1.2 Theme Persistence

**Requirements:**

1. User's theme preference is saved to localStorage
2. Preference is loaded on application startup
3. If no preference exists, default to light mode
4. Preference is updated on every theme change
5. localStorage key: `mqtt-dashboard-theme`
6. Storage value: `'light'` or `'dark'`

**Storage Format:**

```javascript
localStorage.setItem('mqtt-dashboard-theme', 'dark');
localStorage.getItem('mqtt-dashboard-theme'); // Returns 'dark'
```

**Initialization Flow:**

```
App loads → Check localStorage for theme → 
If found: Apply saved theme → Update toggle icon
If not found: Apply default light theme → Update toggle icon
```

### 6.1.3 Theme Application

**Requirements:**

1. Theme is applied via CSS custom properties (CSS variables)
2. Theme is set on `body` element using `data-theme` attribute
3. All colors reference CSS variables
4. Theme switch updates `data-theme` attribute
5. CSS transitions handle smooth color changes

**CSS Implementation:**

```css
/* Light theme (default) */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f3f4f6;
  --text-primary: #1f2937;
  --text-secondary: #6b7280;
  --border-color: #e5e7eb;
  /* ... more variables */
}

/* Dark theme */
[data-theme='dark'] {
  --bg-primary: #1f2937;
  --bg-secondary: #111827;
  --text-primary: #f9fafb;
  --text-secondary: #d1d5db;
  --border-color: #374151;
  /* ... more variables */
}
```

---

## 6.2 Color Schemes

### 6.2.1 Light Theme Colors

**Background Colors:**
- Primary background: `#ffffff` (white)
- Secondary background: `#f3f4f6` (light gray)
- Panel background: `#ffffff` (white)
- Input background: `#ffffff` (white)
- Button background: `#3b82f6` (blue)

**Text Colors:**
- Primary text: `#1f2937` (dark gray)
- Secondary text: `#6b7280` (medium gray)
- Inverse text (on buttons): `#ffffff` (white)

**Border Colors:**
- Primary border: `#e5e7eb` (light gray)
- Focus border: `#3b82f6` (blue)
- Error border: `#ef4444` (red)

**Status Colors:**
- Success: `#10b981` (green)
- Warning: `#f59e0b` (amber)
- Error: `#ef4444` (red)
- Info: `#3b82f6` (blue)

**Log Entry Colors:**
- Connection logs: `#3b82f6` (blue)
- Subscription logs: `#06b6d4` (cyan)
- Publish logs: `#10b981` (green)
- Received logs: `#f59e0b` (amber)
- Error logs: `#ef4444` (red)

**JSON Syntax Highlighting:**
- Keys: `#3b82f6` (blue)
- String values: `#10b981` (green)
- Numbers: `#f59e0b` (amber)
- Booleans/Null: `#8b5cf6` (purple)

### 6.2.2 Dark Theme Colors

**Background Colors:**
- Primary background: `#111827` (very dark gray)
- Secondary background: `#1f2937` (dark gray)
- Panel background: `#1f2937` (dark gray)
- Input background: `#374151` (medium dark gray)
- Button background: `#3b82f6` (blue)

**Text Colors:**
- Primary text: `#f9fafb` (off-white)
- Secondary text: `#d1d5db` (light gray)
- Inverse text (on buttons): `#ffffff` (white)

**Border Colors:**
- Primary border: `#374151` (medium dark gray)
- Focus border: `#60a5fa` (light blue)
- Error border: `#f87171` (light red)

**Status Colors:**
- Success: `#34d399` (light green)
- Warning: `#fbbf24` (light amber)
- Error: `#f87171` (light red)
- Info: `#60a5fa` (light blue)

**Log Entry Colors:**
- Connection logs: `#60a5fa` (light blue)
- Subscription logs: `#22d3ee` (light cyan)
- Publish logs: `#34d399` (light green)
- Received logs: `#fbbf24` (light amber)
- Error logs: `#f87171` (light red)

**JSON Syntax Highlighting:**
- Keys: `#60a5fa` (light blue)
- String values: `#34d399` (light green)
- Numbers: `#fbbf24` (light amber)
- Booleans/Null: `#a78bfa` (light purple)

---

## 6.3 Accessibility Requirements

### 6.3.1 Contrast Ratios

**Requirements:**

1. All text meets WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text)
2. All interactive elements meet WCAG AA contrast ratios
3. Focus indicators are clearly visible in both themes
4. Color is not the only means of conveying information

**Contrast Validation:**

| Element | Light Theme Ratio | Dark Theme Ratio | WCAG AA |
|---------|------------------|------------------|----------|
| Primary text | 12.6:1 | 15.8:1 | ✅ Pass |
| Secondary text | 4.5:1 | 4.5:1 | ✅ Pass |
| Button text | 4.5:1 | 4.5:1 | ✅ Pass |
| Error text | 4.5:1 | 4.5:1 | ✅ Pass |

### 6.3.2 Keyboard Navigation

**Requirements:**

1. Theme toggle is keyboard accessible (Tab key)
2. Theme toggle has visible focus state
3. Theme toggle can be activated with Enter or Space key
4. Focus indicators are clearly visible in both themes

### 6.3.3 Screen Reader Support

**Requirements:**

1. Theme toggle has appropriate ARIA label
2. Theme state change is announced to screen readers
3. Theme toggle button is properly labeled

**ARIA Implementation:**

```html
<button 
  id="theme-toggle" 
  aria-label="Switch to dark mode"
  aria-pressed="false"
>
  ☀
</button>
```

---

## 6.4 Performance Requirements

### 6.4.1 Theme Switching Performance

**Requirements:**

1. Theme switch completes within 100ms
2. No visible layout shift during theme switch
3. Smooth CSS transitions (300-500ms)
4. No JavaScript blocking during theme switch
5. Minimal repaints and reflows

### 6.4.2 Initial Load Performance

**Requirements:**

1. Theme preference loaded from localStorage within 50ms
2. No flash of unstyled content (FOUC)
3. Theme applied before first paint
4. No layout thrashing on initial load

---

## 6.5 Browser Compatibility

### 6.5.1 Supported Browsers

**Requirements:**

1. Chrome 90+
2. Firefox 88+
3. Safari 14+
4. Edge 90+

### 6.5.2 Fallback Behavior

**Requirements:**

1. If CSS custom properties not supported, use fallback colors
2. If localStorage not supported, default to light mode
3. Graceful degradation for older browsers

---

# 7. Technical Architecture

## 7.1 Component Structure

### 7.1.1 New Component: ThemeToggle

**File:** `src/components/ThemeToggle.js`

**Responsibilities:**
- Render theme toggle button
- Handle click events
- Manage theme state
- Persist theme preference
- Update icon based on current theme

**State:**
```javascript
{
  currentTheme: 'light' | 'dark',
  isTransitioning: boolean
}
```

**Methods:**
- `init()` - Initialize component
- `render()` - Render toggle button
- `bindEvents()` - Bind click handler
- `toggleTheme()` - Switch theme
- `saveTheme()` - Save to localStorage
- `loadTheme()` - Load from localStorage
- `updateIcon()` - Update sun/moon icon
- `applyTheme()` - Apply theme to body element

### 7.1.2 Modified Components

**App.js:**
- Mount ThemeToggle component
- Initialize theme on app load
- Apply theme to body element

**themes.css:**
- Define CSS custom properties for light theme
- Define CSS custom properties for dark theme
- Add transition rules for smooth theme switching

**components.css:**
- Update all color references to use CSS variables
- Ensure all components work in both themes

---

## 7.2 State Management

### 7.2.1 Theme State

**Storage:** localStorage

**Key:** `mqtt-dashboard-theme`

**Values:** `'light'` or `'dark'`

**Default:** `'light'`

**State Flow:**

```
localStorage → ThemeToggle.loadTheme() → Apply to body → Update icon
User clicks → ThemeToggle.toggleTheme() → Update localStorage → 
Apply to body → Update icon
```

---

## 7.3 CSS Architecture

### 7.3.1 CSS Custom Properties

**File:** `src/styles/themes.css`

**Structure:**

```css
/* Light Theme (Default) */
:root {
  /* Background Colors */
  --bg-primary: #ffffff;
  --bg-secondary: #f3f4f6;
  --bg-panel: #ffffff;
  --bg-input: #ffffff;
  --bg-button: #3b82f6;
  
  /* Text Colors */
  --text-primary: #1f2937;
  --text-secondary: #6b7280;
  --text-inverse: #ffffff;
  
  /* Border Colors */
  --border-primary: #e5e7eb;
  --border-focus: #3b82f6;
  --border-error: #ef4444;
  
  /* Status Colors */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;
  
  /* Log Colors */
  --log-connection: #3b82f6;
  --log-subscription: #06b6d4;
  --log-publish: #10b981;
  --log-received: #f59e0b;
  --log-error: #ef4444;
  
  /* JSON Syntax Colors */
  --json-key: #3b82f6;
  --json-string: #10b981;
  --json-number: #f59e0b;
  --json-boolean: #8b5cf6;
  
  /* Transitions */
  --transition-speed: 0.3s;
  --transition-easing: ease-in-out;
}

/* Dark Theme */
[data-theme='dark'] {
  /* Background Colors */
  --bg-primary: #111827;
  --bg-secondary: #1f2937;
  --bg-panel: #1f2937;
  --bg-input: #374151;
  --bg-button: #3b82f6;
  
  /* Text Colors */
  --text-primary: #f9fafb;
  --text-secondary: #d1d5db;
  --text-inverse: #ffffff;
  
  /* Border Colors */
  --border-primary: #374151;
  --border-focus: #60a5fa;
  --border-error: #f87171;
  
  /* Status Colors */
  --color-success: #34d399;
  --color-warning: #fbbf24;
  --color-error: #f87171;
  --color-info: #60a5fa;
  
  /* Log Colors */
  --log-connection: #60a5fa;
  --log-subscription: #22d3ee;
  --log-publish: #34d399;
  --log-received: #fbbf24;
  --log-error: #f87171;
  
  /* JSON Syntax Colors */
  --json-key: #60a5fa;
  --json-string: #34d399;
  --json-number: #fbbf24;
  --json-boolean: #a78bfa;
}

/* Global Transitions */
* {
  transition: 
    background-color var(--transition-speed) var(--transition-easing),
    color var(--transition-speed) var(--transition-easing),
    border-color var(--transition-speed) var(--transition-easing);
}
```

---

# 8. Implementation Tasks

## 8.1 Task Breakdown

### Task 1: Create ThemeToggle Component
- Create `src/components/ThemeToggle.js`
- Implement theme state management
- Add click handler for theme switching
- Implement localStorage persistence
- Add icon update logic

### Task 2: Define CSS Variables
- Update `src/styles/themes.css`
- Define light theme CSS variables
- Define dark theme CSS variables
- Add transition rules
- Ensure all colors use CSS variables

### Task 3: Update App.js
- Import ThemeToggle component
- Mount ThemeToggle in top-right corner
- Initialize theme on app load
- Apply theme to body element

### Task 4: Update Component Styles
- Review all component CSS files
- Replace hardcoded colors with CSS variables
- Test all components in both themes
- Ensure consistent styling

### Task 5: Add Accessibility Features
- Add ARIA labels to theme toggle
- Ensure keyboard navigation works
- Validate contrast ratios
- Test with screen readers

### Task 6: Test Theme Switching
- Test theme toggle functionality
- Verify localStorage persistence
- Test initial load with saved theme
- Verify smooth transitions
- Test in all supported browsers

### Task 7: Performance Optimization
- Optimize CSS transitions
- Minimize repaints and reflows
- Test theme switching performance
- Ensure no layout shifts

### Task 8: Documentation
- Update README with theme feature
- Document CSS variables for customization
- Add accessibility notes
- Update architecture documentation

---

# 9. Testing Strategy

## 9.1 Unit Tests

**ThemeToggle Component:**
- Test theme switching logic
- Test localStorage save/load
- Test icon updates
- Test event handling

**CSS Variables:**
- Test all color variables
- Test theme application
- Test transitions

## 9.2 Integration Tests

**App Integration:**
- Test ThemeToggle mounting
- Test theme initialization
- Test theme persistence across page reloads

**Component Integration:**
- Test all components in light theme
- Test all components in dark theme
- Test theme switching with active components

## 9.3 Manual Testing

**Functional Testing:**
- Test theme toggle button
- Test localStorage persistence
- Test initial load behavior
- Test all features in both themes

**Visual Testing:**
- Verify color contrast in both themes
- Check for visual inconsistencies
- Test on different screen sizes
- Test in different browsers

**Accessibility Testing:**
- Test keyboard navigation
- Test with screen readers
- Validate contrast ratios
- Test with accessibility tools

**Performance Testing:**
- Measure theme switch time
- Check for layout shifts
- Test with slow connections
- Monitor memory usage

---

# 10. Acceptance Criteria

The v0.2 release is complete when:

- [ ] Theme toggle button is visible in top-right corner
- [ ] Sun icon displays for light mode
- [ ] Moon icon displays for dark mode
- [ ] Clicking toggle switches theme immediately
- [ ] Theme preference is saved to localStorage
- [ ] Theme preference is loaded on app startup
- [ ] Default theme is light mode if no preference exists
- [ ] All UI components display correctly in light theme
- [ ] All UI components display correctly in dark theme
- [ ] Smooth transitions occur between themes (300-500ms)
- [ ] No functionality is lost during theme switch
- [ ] All colors meet WCAG AA contrast ratios
- [ ] Theme toggle is keyboard accessible
- [ ] Theme toggle has appropriate ARIA labels
- [ ] Theme works in all supported browsers
- [ ] No flash of unstyled content on initial load
- [ ] Theme switch completes within 100ms
- [ ] All v0.1 features work in both themes

---

# 11. Future Enhancements (Beyond v0.2)

Possible future theme-related features:

- System preference detection (auto theme based on OS settings)
- Custom color schemes (blue theme, green theme, etc.)
- Theme editor with color picker
- Per-component theme customization
- Theme marketplace or plugin system
- Scheduled theme switching (auto dark at night)
- Multiple theme profiles
- Export/import theme configurations

---

# 12. Development Stack

**Frontend:**
- Vite (existing)
- JavaScript ES6+ (existing)
- CSS Custom Properties (CSS Variables)

**No new dependencies required**

---

# 13. Milestones

**Phase 1: Core Theme Toggle (Week 1)**
- Create ThemeToggle component
- Define CSS variables
- Implement basic theme switching

**Phase 2: Integration & Styling (Week 1-2)**
- Update App.js
- Update all component styles
- Ensure consistent styling

**Phase 3: Accessibility & Performance (Week 2)**
- Add accessibility features
- Optimize performance
- Test across browsers

**Phase 4: Testing & Documentation (Week 2)**
- Complete testing suite
- Write documentation
- Finalize v0.2 release

---

# 14. Risk Assessment

## 14.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|---------|------------|
| CSS variable browser support issues | Low | Medium | Use fallback colors for older browsers |
| localStorage not available | Low | Low | Default to light mode |
| Performance degradation | Low | Low | Optimize transitions, test performance |
| Contrast ratio issues | Medium | Medium | Validate colors with WCAG tools |

## 14.2 User Experience Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|---------|------------|
| Users can't find toggle | Low | Low | Make toggle prominent and intuitive |
| Theme causes eye strain | Low | Medium | Use carefully selected colors, test with users |
| Inconsistent styling | Medium | Medium | Thorough testing in both themes |

---

# 15. Success Metrics

- **User Adoption**: Percentage of users who switch themes at least once
- **Theme Preference**: Percentage of users preferring dark vs light mode
- **User Satisfaction**: Feedback on theme quality and usability
- **Accessibility**: WCAG AA compliance score
- **Performance**: Theme switch time < 100ms

---

# End of PRD v0.2
