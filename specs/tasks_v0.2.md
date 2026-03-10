# MQTT Dashboard v0.2 - Implementation Tasks

## Overview
This document breaks down the MQTT Dashboard v0.2 dark mode feature into atomic, actionable implementation tasks organized by development phases.

---

## Phase 0: Project Setup & Preparation

### Task 0.1: Review v0.2 PRD
- Read and understand [`mqtt_dashboard_prd_v0.2.md`](mqtt_dashboard_prd_v0.2.md)
- Review functional requirements
- Review color scheme specifications
- Review accessibility requirements
- Review technical architecture

### Task 0.2: Review Existing Codebase
- Review current CSS structure in [`src/styles/themes.css`](../src/styles/themes.css)
- Review current CSS structure in [`src/styles/components.css`](../src/styles/components.css)
- Review [`src/App.js`](../src/App.js) for integration points
- Review existing component structure
- Identify all hardcoded colors that need to be converted to CSS variables

### Task 0.3: Set Up Development Environment
- Ensure v0.1 is fully functional
- Create backup of current working state
- Set up branch for v0.2 development
- Verify all dependencies are installed

---

## Phase 1: Core Theme Toggle Component

### Task 1.1: Create ThemeToggle Component File
- Create new file [`src/components/ThemeToggle.js`](../src/components/ThemeToggle.js)
- Set up component class structure
- Define component constructor
- Add container element validation

### Task 1.2: Implement ThemeToggle State Management
- Define theme state variable (currentTheme: 'light' | 'dark')
- Define transition state variable (isTransitioning: boolean)
- Implement state update methods
- Add state change tracking

### Task 1.3: Implement ThemeToggle Render Method
- Create render() method for toggle button
- Add button HTML structure
- Add sun icon (☀) for light mode
- Add moon icon (☾) for dark mode
- Position button in top-right corner
- Add appropriate CSS classes

### Task 1.4: Implement ThemeToggle Event Binding
- Create bindEvents() method
- Add click event listener to toggle button
- Implement toggleTheme() handler
- Add keyboard event listeners (Enter, Space)
- Add focus event listeners for accessibility

### Task 1.5: Implement Theme Switching Logic
- Create toggleTheme() method
- Check current theme state
- Switch to opposite theme
- Update component state
- Trigger theme application

### Task 1.6: Implement localStorage Persistence
- Create saveTheme() method
- Save theme to localStorage with key 'mqtt-dashboard-theme'
- Handle localStorage errors gracefully
- Add error logging for save failures

### Task 1.7: Implement localStorage Loading
- Create loadTheme() method
- Read theme from localStorage
- Validate theme value ('light' or 'dark')
- Default to 'light' if no value exists
- Handle localStorage errors gracefully

### Task 1.8: Implement Icon Update Logic
- Create updateIcon() method
- Update button icon based on current theme
- Switch between sun (☀) and moon (☾) icons
- Ensure icon is centered and properly sized

### Task 1.9: Implement Theme Application
- Create applyTheme() method
- Apply data-theme attribute to body element
- Set value to 'light' or 'dark'
- Trigger CSS transitions
- Update ARIA labels for screen readers

### Task 1.10: Implement ThemeToggle Initialization
- Create init() method
- Call render() to create UI
- Call bindEvents() to set up handlers
- Call loadTheme() to get saved preference
- Call applyTheme() to apply initial theme
- Call updateIcon() to set correct icon

### Task 1.11: Add ARIA Attributes to ThemeToggle
- Add aria-label to toggle button
- Update aria-label dynamically (e.g., "Switch to dark mode" vs "Switch to light mode")
- Add aria-pressed attribute
- Ensure proper screen reader announcements

### Task 1.12: Implement ThemeToggle Cleanup
- Create destroy() method
- Remove event listeners
- Clean up component references
- Handle component unmounting

---

## Phase 2: CSS Variables and Themes

### Task 2.1: Define Light Theme CSS Variables
- Open [`src/styles/themes.css`](../src/styles/themes.css)
- Define :root selector for light theme
- Add background color variables (--bg-primary, --bg-secondary, --bg-panel, --bg-input, --bg-button)
- Add text color variables (--text-primary, --text-secondary, --text-inverse)
- Add border color variables (--border-primary, --border-focus, --border-error)
- Add status color variables (--color-success, --color-warning, --color-error, --color-info)
- Add log color variables (--log-connection, --log-subscription, --log-publish, --log-received, --log-error)
- Add JSON syntax color variables (--json-key, --json-string, --json-number, --json-boolean)

### Task 2.2: Define Dark Theme CSS Variables
- Add [data-theme='dark'] selector to [`themes.css`](../src/styles/themes.css)
- Override background color variables for dark theme
- Override text color variables for dark theme
- Override border color variables for dark theme
- Override status color variables for dark theme
- Override log color variables for dark theme
- Override JSON syntax color variables for dark theme

### Task 2.3: Add Transition Variables
- Add --transition-speed variable (0.3s)
- Add --transition-easing variable (ease-in-out)
- Define consistent transition timing across themes

### Task 2.4: Implement Global Transitions
- Add global transition rule for all elements
- Transition background-color with variables
- Transition color with variables
- Transition border-color with variables
- Ensure smooth theme switching

### Task 2.5: Define Theme Toggle Button Styles
- Add styles for .theme-toggle class
- Set button positioning (top-right, fixed or absolute)
- Set button dimensions (40-48px)
- Set button background color using CSS variables
- Set button border using CSS variables
- Add hover state styles
- Add active/pressed state styles
- Add focus state styles for keyboard navigation

### Task 2.6: Define Icon Styles
- Add styles for theme toggle icons
- Set icon size (20-24px)
- Center icon within button
- Set icon color using CSS variables
- Add subtle animation on hover (optional scale effect)

### Task 2.7: Test CSS Variables in Browser
- Open application in browser
- Verify CSS variables are defined
- Test light theme variables
- Test dark theme variables
- Verify variables are accessible via JavaScript
- Check browser compatibility

---

## Phase 3: Component Integration

### Task 3.1: Import ThemeToggle in App.js
- Open [`src/App.js`](../src/App.js)
- Import ThemeToggle component
- Add import statement at top of file

### Task 3.2: Create ThemeToggle Container in HTML
- Add container element for ThemeToggle in App.js render method
- Position container in top-right corner
- Ensure container is outside main panel layout
- Add appropriate ID or class for styling

### Task 3.3: Mount ThemeToggle Component
- Instantiate ThemeToggle component in App.js
- Pass container ID to constructor
- Call init() method on ThemeToggle
- Store reference for cleanup

### Task 3.4: Initialize Theme on App Load
- Modify App.js init() method
- Ensure theme is initialized before other components
- Apply theme to body element early
- Prevent flash of unstyled content (FOUC)

### Task 3.5: Add ThemeToggle Cleanup to App
- Modify App.js destroy() method
- Call ThemeToggle.destroy() on app cleanup
- Ensure proper resource cleanup

### Task 3.6: Test ThemeToggle Integration
- Run application
- Verify ThemeToggle button appears in top-right corner
- Verify button is clickable
- Verify icon displays correctly
- Test theme switching
- Verify no console errors

---

## Phase 4: Update Component Styles

### Task 4.1: Update ConnectionSection Styles
- Open [`src/styles/components.css`](../src/styles/components.css)
- Replace hardcoded colors with CSS variables in .connection-section
- Update background colors (--bg-primary, --bg-secondary)
- Update text colors (--text-primary, --text-secondary)
- Update border colors (--border-primary)
- Update button colors (--bg-button, --text-inverse)
- Update input colors (--bg-input, --text-primary)
- Test ConnectionSection in light theme
- Test ConnectionSection in dark theme

### Task 4.2: Update SubscriptionSection Styles
- Replace hardcoded colors with CSS variables in .subscription-section
- Update background colors
- Update text colors
- Update border colors
- Update button colors
- Update input colors
- Test SubscriptionSection in light theme
- Test SubscriptionSection in dark theme

### Task 4.3: Update PublishSection Styles
- Replace hardcoded colors with CSS variables in .publish-section
- Update background colors
- Update text colors
- Update border colors
- Update button colors
- Update input colors
- Test PublishSection in light theme
- Test PublishSection in dark theme

### Task 4.4: Update LogPanel Styles
- Replace hardcoded colors with CSS variables in .log-panel
- Update background colors
- Update text colors
- Update border colors
- Update scrollbar styles for both themes
- Test LogPanel in light theme
- Test LogPanel in dark theme

### Task 4.5: Update LogEntry Styles
- Replace hardcoded colors with CSS variables in .log-entry
- Update log type colors (--log-connection, --log-subscription, --log-publish, --log-received, --log-error)
- Update timestamp colors
- Update message colors
- Update JSON syntax colors (--json-key, --json-string, --json-number, --json-boolean)
- Test LogEntry in light theme
- Test LogEntry in dark theme

### Task 4.6: Update ExportControls Styles
- Replace hardcoded colors with CSS variables in .export-controls
- Update background colors
- Update text colors
- Update button colors
- Test ExportControls in light theme
- Test ExportControls in dark theme

### Task 4.7: Update ControlPanel Styles
- Replace hardcoded colors with CSS variables in .control-panel
- Update background colors
- Update text colors
- Update border colors
- Test ControlPanel in light theme
- Test ControlPanel in dark theme

### Task 4.8: Update Form Input Styles
- Replace hardcoded colors with CSS variables in .form-input and .form-textarea
- Update background colors (--bg-input)
- Update text colors (--text-primary)
- Update border colors (--border-primary)
- Update focus border colors (--border-focus)
- Test inputs in light theme
- Test inputs in dark theme

### Task 4.9: Update Button Styles
- Replace hardcoded colors with CSS variables in .btn classes
- Update button background colors (--bg-button)
- Update button text colors (--text-inverse)
- Update hover states
- Update disabled states
- Test buttons in light theme
- Test buttons in dark theme

### Task 4.10: Update Status Indicator Styles
- Replace hardcoded colors with CSS variables in .status-indicator
- Update connection status colors
- Update subscription status colors
- Test status indicators in light theme
- Test status indicators in dark theme

### Task 4.11: Update Error Message Styles
- Replace hardcoded colors with CSS variables in .error-message
- Update error text color (--color-error)
- Update error background color
- Update error border color (--border-error)
- Test error messages in light theme
- Test error messages in dark theme

### Task 4.12: Update Layout Styles
- Open [`src/styles/layout.css`](../src/styles/layout.css)
- Replace hardcoded colors with CSS variables
- Update panel background colors
- Update border colors
- Test layout in light theme
- Test layout in dark theme

### Task 4.13: Update Main Styles
- Open [`src/styles/main.css`](../src/styles/main.css)
- Replace hardcoded colors with CSS variables
- Update global background colors
- Update global text colors
- Test main styles in light theme
- Test main styles in dark theme

---

## Phase 5: Accessibility Features

### Task 5.1: Add Keyboard Navigation to ThemeToggle
- Ensure ThemeToggle button is focusable
- Add tabindex="0" if needed
- Test Tab navigation to toggle button
- Verify focus ring is visible in both themes
- Verify focus indicator meets contrast requirements

### Task 5.2: Add Enter/Space Key Support
- Add keyboard event listener for Enter key
- Add keyboard event listener for Space key
- Ensure both keys trigger theme toggle
- Prevent default behavior for Space key
- Test keyboard activation

### Task 5.3: Add ARIA Labels to ThemeToggle
- Add aria-label attribute to toggle button
- Set initial aria-label to "Switch to dark mode"
- Update aria-label dynamically when theme changes
- Ensure label describes current action
- Test with screen reader

### Task 5.4: Add aria-pressed Attribute
- Add aria-pressed attribute to toggle button
- Set to "false" for light mode
- Set to "true" for dark mode
- Update dynamically on theme change
- Test with screen reader

### Task 5.5: Add aria-live Region for Theme Announcements
- Create aria-live region for theme announcements
- Announce theme changes to screen readers
- Use polite or assertive setting appropriately
- Test screen reader announcements

### Task 5.6: Validate Contrast Ratios
- Use WCAG contrast checker tool
- Validate all text colors in light theme
- Validate all text colors in dark theme
- Validate button text contrast
- Validate error message contrast
- Ensure all meet WCAG AA (4.5:1 for normal text, 3:1 for large text)

### Task 5.7: Test Focus Indicators
- Verify focus indicators are visible in light theme
- Verify focus indicators are visible in dark theme
- Test focus on all interactive elements
- Ensure focus indicators have sufficient contrast
- Test keyboard navigation through entire app

### Task 5.8: Test with Screen Reader
- Test application with NVDA (Windows)
- Test application with VoiceOver (macOS)
- Test application with JAWS (Windows)
- Verify theme toggle is announced
- Verify theme changes are announced
- Ensure all features are accessible

---

## Phase 6: Performance Optimization

### Task 6.1: Optimize CSS Transitions
- Review all transition rules
- Ensure transitions use transform and opacity (GPU accelerated)
- Avoid animating layout properties (width, height, margin, padding)
- Test transition smoothness
- Measure transition performance

### Task 6.2: Minimize Repaints and Reflows
- Review theme switch logic
- Batch DOM updates where possible
- Use requestAnimationFrame for animations
- Test for layout thrashing
- Use browser DevTools to measure performance

### Task 6.3: Optimize localStorage Access
- Ensure localStorage access is efficient
- Cache localStorage values where appropriate
- Handle localStorage errors gracefully
- Test localStorage performance
- Add error handling for quota exceeded

### Task 6.4: Prevent Flash of Unstyled Content (FOUC)
- Add inline CSS to head to prevent FOUC
- Set initial theme before JavaScript loads
- Use data-theme attribute on body in HTML
- Test initial load performance
- Verify no visible theme flash

### Task 6.5: Optimize Icon Rendering
- Ensure icons render efficiently
- Use Unicode characters or optimized SVG
- Avoid unnecessary icon re-rendering
- Test icon rendering performance
- Ensure icons are crisp on high-DPI displays

### Task 6.6: Measure Theme Switch Performance
- Use browser DevTools Performance tab
- Measure time from click to theme change
- Target: < 100ms for theme switch
- Identify performance bottlenecks
- Optimize based on measurements

### Task 6.7: Test on Slow Connections
- Simulate slow network conditions
- Test theme loading on 3G
- Test theme loading on 4G
- Ensure theme applies quickly
- Verify no blocking operations

### Task 6.8: Memory Leak Testing
- Test for memory leaks during theme switching
- Monitor memory usage over time
- Switch themes repeatedly (100+ times)
- Check for memory growth
- Fix any identified leaks

---

## Phase 7: Testing

### Task 7.1: Manual Testing - Theme Toggle Functionality
- Test clicking toggle button switches theme
- Verify icon updates immediately
- Verify theme applies to entire application
- Test multiple rapid clicks
- Verify no errors in console

### Task 7.2: Manual Testing - localStorage Persistence
- Switch to dark mode
- Refresh page
- Verify dark mode persists
- Switch to light mode
- Refresh page
- Verify light mode persists
- Clear localStorage
- Refresh page
- Verify default to light mode

### Task 7.3: Manual Testing - Initial Load
- Clear localStorage
- Load application
- Verify light mode is default
- Set dark mode in localStorage
- Load application
- Verify dark mode loads immediately
- Check for flash of unstyled content

### Task 7.4: Manual Testing - All Components in Light Theme
- Test ConnectionSection in light theme
- Test SubscriptionSection in light theme
- Test PublishSection in light theme
- Test LogPanel in light theme
- Test ExportControls in light theme
- Verify all components display correctly
- Check for color inconsistencies

### Task 7.5: Manual Testing - All Components in Dark Theme
- Test ConnectionSection in dark theme
- Test SubscriptionSection in dark theme
- Test PublishSection in dark theme
- Test LogPanel in dark theme
- Test ExportControls in dark theme
- Verify all components display correctly
- Check for color inconsistencies

### Task 7.6: Manual Testing - v0.1 Features in Both Themes
- Test MQTT connection in light theme
- Test MQTT connection in dark theme
- Test subscription in light theme
- Test subscription in dark theme
- Test publishing (JSON) in light theme
- Test publishing (JSON) in dark theme
- Test publishing (HEX) in light theme
- Test publishing (HEX) in dark theme
- Test log display in light theme
- Test log display in dark theme
- Test log export in light theme
- Test log export in dark theme
- Verify all v0.1 features work in both themes

### Task 7.7: Manual Testing - Smooth Transitions
- Switch from light to dark
- Verify transition is smooth (300-500ms)
- Switch from dark to light
- Verify transition is smooth
- Check for jarring transitions
- Verify no layout shifts during transition

### Task 7.8: Manual Testing - Responsive Design
- Test light theme on mobile devices
- Test dark theme on mobile devices
- Test light theme on tablet devices
- Test dark theme on tablet devices
- Test light theme on desktop
- Test dark theme on desktop
- Verify responsive design works in both themes

### Task 7.9: Browser Compatibility Testing
- Test in Chrome 90+
- Test in Firefox 88+
- Test in Safari 14+
- Test in Edge 90+
- Verify theme toggle works in all browsers
- Verify CSS variables work in all browsers
- Check for browser-specific issues

### Task 7.10: Visual Regression Testing
- Take screenshots of light theme
- Take screenshots of dark theme
- Compare with design specifications
- Check for visual inconsistencies
- Verify color accuracy
- Document any visual issues

---

## Phase 8: Documentation

### Task 8.1: Update README.md
- Add dark mode feature description
- Add instructions for using theme toggle
- Add screenshots of both themes
- Document localStorage behavior
- Add accessibility notes
- Update feature list

### Task 8.2: Document CSS Variables
- Create CSS variable reference guide
- Document all color variables
- Document usage examples
- Add customization instructions
- Include both light and dark theme values

### Task 8.3: Update Architecture Documentation
- Update [`specs/architecture.md`](architecture.md) with ThemeToggle component
- Add ThemeToggle to component diagram
- Update state model with theme state
- Update event flow diagrams
- Document theme switching flow

### Task 8.4: Create Theme Customization Guide
- Document how to customize colors
- Explain CSS variable system
- Provide examples of theme modifications
- Add best practices for theme customization
- Include contrast ratio guidelines

### Task 8.5: Update Changelog
- Add v0.2 release notes
- List new features (dark mode)
- List bug fixes
- List breaking changes (if any)
- Add upgrade instructions from v0.1

### Task 8.6: Add Accessibility Documentation
- Document accessibility features
- Add keyboard shortcuts documentation
- Include screen reader compatibility notes
- Document WCAG compliance
- Add testing guidelines

### Task 8.7: Create Testing Documentation
- Document testing procedures
- Include test cases for theme feature
- Document browser compatibility
- Add performance benchmarks
- Include known issues and workarounds

---

## Phase 9: Finalization

### Task 9.1: Code Review
- Review all new code for consistency
- Check for code duplication
- Verify coding standards are followed
- Review CSS for optimization opportunities
- Ensure proper error handling

### Task 9.2: Final Testing Round
- Run all manual tests again
- Test on multiple browsers
- Test on different devices
- Verify all acceptance criteria are met
- Document any remaining issues

### Task 9.3: Performance Validation
- Measure theme switch performance
- Verify < 100ms target is met
- Check memory usage
- Verify no memory leaks
- Document performance metrics

### Task 9.4: Accessibility Validation
- Run WCAG compliance check
- Verify all contrast ratios
- Test with screen readers
- Verify keyboard navigation
- Document accessibility compliance

### Task 9.5: Prepare Release
- Update version number to 0.2.0
- Tag release in version control
- Create release notes
- Prepare deployment
- Test production build

### Task 9.6: Deploy v0.2
- Build production bundle
- Deploy to hosting environment
- Verify deployment is successful
- Test deployed application
- Monitor for issues

---

## Summary Statistics

- **Total Tasks:** 95
- **Phase 0 (Setup):** 3 tasks
- **Phase 1 (Core Toggle):** 12 tasks
- **Phase 2 (CSS Variables):** 7 tasks
- **Phase 3 (Integration):** 6 tasks
- **Phase 4 (Component Styles):** 13 tasks
- **Phase 5 (Accessibility):** 8 tasks
- **Phase 6 (Performance):** 8 tasks
- **Phase 7 (Testing):** 10 tasks
- **Phase 8 (Documentation):** 7 tasks
- **Phase 9 (Finalization):** 6 tasks

---

## Task Dependencies

### Critical Path (must be completed in order):
1. Phase 0: All tasks must be completed first
2. Phase 1: Tasks 1.1 → 1.2 → 1.3 → 1.4 → 1.5 → 1.6 → 1.7 → 1.8 → 1.9 → 1.10 → 1.11 → 1.12
3. Phase 2: Depends on Phase 1 completion
4. Phase 3: Depends on Phase 1 and 2 completion
5. Phase 4: Depends on Phase 2 completion
6. Phase 5: Depends on Phase 3 completion
7. Phase 6: Depends on Phase 4 completion
8. Phase 7: Depends on Phase 4 and 5 completion
9. Phase 8: Depends on Phase 7 completion
10. Phase 9: Depends on all previous phases complete

### Parallelizable Tasks:
- Phase 4 tasks (4.1-4.13) can be done in parallel
- Phase 7 tasks (7.4-7.6) can be done in parallel
- Phase 8 tasks (8.1-8.7) can be done in parallel
- Phase 9 tasks (9.1-9.3) can be done in parallel

---

## Notes

- Each task is atomic and can be completed independently
- Tasks are ordered logically but some can be done in parallel
- Testing tasks should be performed after implementation
- Documentation can be written alongside development
- Performance testing should be done near the end
- All tasks focus on WHAT needs to be built, not HOW to implement
- Refer to [`mqtt_dashboard_prd_v0.2.md`](mqtt_dashboard_prd_v0.2.md) for detailed requirements
- Refer to [`architecture.md`](architecture.md) for system design

---

## Acceptance Criteria Checklist

The v0.2 release is complete when all of the following are met:

### Functional Requirements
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

### Accessibility Requirements
- [ ] All colors meet WCAG AA contrast ratios
- [ ] Theme toggle is keyboard accessible
- [ ] Theme toggle has appropriate ARIA labels
- [ ] Focus indicators are clearly visible in both themes
- [ ] Screen reader announces theme changes

### Performance Requirements
- [ ] Theme switch completes within 100ms
- [ ] No flash of unstyled content on initial load
- [ ] Smooth CSS transitions with no jank
- [ ] No memory leaks during theme switching

### Browser Compatibility
- [ ] Theme works in Chrome 90+
- [ ] Theme works in Firefox 88+
- [ ] Theme works in Safari 14+
- [ ] Theme works in Edge 90+

### v0.1 Feature Compatibility
- [ ] All v0.1 features work in light theme
- [ ] All v0.1 features work in dark theme
- [ ] No regressions from v0.1 functionality

### Documentation
- [ ] README.md updated with theme feature
- [ ] CSS variables documented
- [ ] Architecture documentation updated
- [ ] Accessibility notes added
- [ ] Release notes prepared

---

**End of v0.2 Implementation Tasks**
