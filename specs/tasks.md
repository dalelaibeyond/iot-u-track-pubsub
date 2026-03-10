# MQTT Dashboard - Implementation Tasks

## Overview
This document breaks down the MQTT Dashboard project into atomic, actionable implementation tasks organized by development phases.

---

## Phase 0: Project Setup & Infrastructure

### Task 0.1: Initialize Vite Project
- Create new Vite project with JavaScript template
- Configure project structure
- Set up basic package.json with required dependencies

### Task 0.2: Install Dependencies
- Install MQTT.js library
- Install any additional UI/utility libraries (if needed)
- Verify all dependencies are correctly installed

### Task 0.3: Configure Project Structure
- Create source directory structure
- Set up component folders
- Set up utility folders
- Set up style folders

### Task 0.4: Configure Build & Development
- Set up Vite configuration
- Configure development server
- Configure build output settings
- Test build process works correctly

---

## Phase 1: Basic UI & Connection Management

### Task 1.1: Create Main Application Layout
- Create two-panel layout (left control panel, right log panel)
- Implement responsive grid or flexbox layout
- Set up basic styling for panel separation
- Ensure layout fills viewport

### Task 1.2: Create Broker Connection Section UI
- Create input field for Broker URL (required)
- Create input field for Username (optional)
- Create input field for Password (optional, password type)
- Create Connect button
- Create Disconnect button
- Style connection section with proper spacing and labels

### Task 1.3: Implement Connection State Management
- Create connection state variable (connected/disconnected)
- Create state for connection credentials
- Implement state update functions
- Add connection status indicator in UI

### Task 1.4: Implement MQTT Client Initialization
- Import and configure MQTT.js client
- Create client instance management
- Set up client connection options
- Implement client cleanup on disconnect

### Task 1.5: Implement Connect Functionality
- Create connect function that reads form inputs
- Validate broker URL is not empty
- Call MQTT client connect with credentials
- Handle connection success event
- Handle connection error event
- Log connection result to console (temporary)

### Task 1.6: Implement Disconnect Functionality
- Create disconnect function
- Call MQTT client end method
- Clear connection state
- Log disconnection result to console (temporary)

### Task 1.7: Add Connection Event Handlers
- Set up 'connect' event listener
- Set up 'error' event listener
- Set up 'close' event listener
- Set up 'offline' event listener
- Update UI state based on events

### Task 1.8: Implement Connection Status Display
- Add visual indicator for connection status
- Display connected/disconnected text
- Display broker URL when connected
- Update status on connection state changes

---

## Phase 2: Topic Subscription & Publishing

### Task 2.1: Create Topic Subscription Section UI
- Create input field for topics (supports multiple topics separated by ";")
- Add placeholder text showing example format
- Create Subscribe button
- Create Unsubscribe button
- Style subscription section properly

### Task 2.2: Implement Subscription State Management
- Create state for subscribed topics list
- Create state for subscription status
- Implement functions to add/remove topics from state
- Track active subscriptions

### Task 2.3: Implement Topic Parsing Logic
- Create function to parse topic input string
- Split input by ";" delimiter
- Trim whitespace from each topic
- Validate topic format
- Return array of valid topics

### Task 2.4: Implement Subscribe Functionality
- Create subscribe function that calls MQTT client subscribe
- Loop through parsed topics and subscribe to each
- Handle subscription success for each topic
- Handle subscription failure for each topic
- Update subscribed topics state on success
- Log subscription results to console (temporary)

### Task 2.5: Implement Unsubscribe Functionality
- Create unsubscribe function
- Parse topics from input field
- Call MQTT client unsubscribe for each topic
- Handle unsubscription success/failure
- Update subscribed topics state
- Log unsubscription results to console (temporary)

### Task 2.6: Display Subscribed Topics List
- Create UI component to show active subscriptions
- Display each subscribed topic in list format
- Add visual indicator for subscription status
- Update list dynamically on subscribe/unsubscribe

### Task 2.7: Create Publish Section UI
- Create input field for Publish topic (single topic)
- Create textarea for Message payload
- Add JSON format checkbox (default checked)
- Add HEX format checkbox
- Create Publish button
- Style publish section properly

### Task 2.8: Implement Publish Format Selection Logic
- Create state for selected format (JSON/HEX)
- Implement mutual exclusion between JSON and HEX checkboxes
- Ensure only one format can be selected at a time
- Set JSON as default selection

### Task 2.9: Implement JSON Payload Validation
- Create function to validate JSON payload
- Check if payload is valid JSON format
- Return validation result with error message if invalid
- Handle empty payload case

### Task 2.10: Implement HEX Payload Validation
- Create function to validate HEX payload
- Remove spaces from HEX string
- Check for odd number of characters
- Validate all characters are valid HEX (0-9, A-F, a-f)
- Check for empty payload
- Return validation result with error message if invalid

### Task 2.11: Implement HEX to Buffer Conversion
- Create function to convert HEX string to Buffer
- Use Buffer.from() with "hex" encoding
- Handle conversion errors
- Return buffer with byte count

### Task 2.12: Implement JSON Publish Logic
- Create function to publish JSON payload
- Validate JSON payload before publishing
- Convert JSON string to UTF-8 buffer
- Call MQTT client publish with topic and buffer
- Handle publish success
- Handle publish failure
- Log publish action with format info

### Task 2.13: Implement HEX Publish Logic
- Create function to publish HEX payload
- Validate HEX payload before publishing
- Convert HEX string to binary buffer
- Call MQTT client publish with topic and buffer
- Handle publish success
- Handle publish failure
- Log publish action with HEX info and byte count

### Task 2.14: Implement Main Publish Handler
- Create unified publish function
- Check selected format (JSON or HEX)
- Route to appropriate publish logic (JSON or HEX)
- Display validation errors in UI if payload invalid
- Clear payload field after successful publish (optional)

---

## Phase 3: Log Panel & Parser Integration

### Task 3.1: Create Log Panel UI Structure
- Create log panel container in right panel
- Set up scrollable log display area
- Add header with log panel title
- Style log panel with proper dimensions

### Task 3.2: Implement Log Entry Data Structure
- Define log entry object structure (timestamp, type, topic, message, parsed)
- Create state for log history array
- Implement function to add log entry to state
- Implement function to clear log history (optional)

### Task 3.3: Implement Timestamp Generation
- Create function to generate formatted timestamp
- Format as [HH:MM:SS]
- Use current system time
- Ensure consistent format across all logs

### Task 3.4: Implement Connection Log Entries
- Create function to log connection events
- Format: "[timestamp] CONNECTED to broker_url"
- Format: "[timestamp] DISCONNECTED from broker_url"
- Format: "[timestamp] CONNECTION ERROR: error_message"
- Add to log history state

### Task 3.5: Implement Subscription Log Entries
- Create function to log subscription events
- Format: "[timestamp] SUBSCRIBED topic: topic_name"
- Format: "[timestamp] UNSUBSCRIBED topic: topic_name"
- Format: "[timestamp] SUBSCRIPTION ERROR: topic_name - error_message"
- Add to log history state

### Task 3.6: Implement Publish Log Entries
- Create function to log publish events
- Format: "[timestamp] PUBLISHED topic: topic_name"
- Include format info (JSON or HEX)
- Include byte count for HEX
- Add to log history state

### Task 3.7: Implement Received Message Log Entries
- Create function to log received messages
- Format: "[timestamp] RECEIVED topic: topic_name"
- Include raw payload
- Include parsed JSON if available
- Add to log history state

### Task 3.8: Implement Error Log Entries
- Create function to log errors
- Format: "[timestamp] ERROR: error_message"
- Include context if available (topic, operation)
- Style error logs distinctly
- Add to log history state

### Task 3.9: Set Up MQTT Message Received Handler
- Create 'message' event listener on MQTT client
- Extract topic and payload from message
- Call parser function on payload
- Create log entry for received message
- Add to log history state
- Trigger UI update

### Task 3.10: Create Parser Module (parser.js)
- Create parser.js file in utils or lib folder
- Implement parse function with topic and payload parameters
- Try to parse payload as JSON
- On success: return parsed JSON object
- On failure: return object with raw payload
- Export parse function

### Task 3.11: Integrate Parser with Message Handler
- Import parse function from parser.js
- Call parse function in message received handler
- Store parsed result in log entry
- Handle parser errors gracefully

### Task 3.12: Implement Log Panel Rendering
- Create function to render log entries to UI
- Map over log history state
- Create HTML elements for each log entry
- Apply appropriate styling based on log type
- Append to log panel container
- Auto-scroll to bottom on new entries

### Task 3.13: Implement JSON Syntax Highlighting
- Create function to format JSON with colors
- Style keys in blue
- Style string values in green
- Style numbers in orange
- Style booleans and null in purple
- Apply syntax highlighting to parsed JSON in logs

### Task 3.14: Implement Log Type Styling
- Define CSS classes for different log types
- Style connection logs (e.g., blue)
- Style subscription logs (e.g., cyan)
- Style publish logs (e.g., green)
- Style received logs (e.g., yellow/orange)
- Style error logs (e.g., red)

### Task 3.15: Connect All Actions to Log System
- Update connect function to log to panel
- Update disconnect function to log to panel
- Update subscribe function to log to panel
- Update unsubscribe function to log to panel
- Update publish function to log to panel
- Update error handlers to log to panel

---

## Phase 4: Log Export Functionality

### Task 4.1: Create Export Section UI
- Add "Save Logs" button to log panel header
- Add format selector (dropdown or radio buttons) for .txt or .md
- Style export controls properly

### Task 4.2: Implement Export Format State
- Create state for selected export format
- Default to .txt format
- Implement format change handler

### Task 4.3: Implement Log to Text Conversion
- Create function to convert log history to plain text
- Format each log entry with timestamp and content
- Preserve JSON formatting
- Join entries with newlines
- Return formatted string

### Task 4.4: Implement Log to Markdown Conversion
- Create function to convert log history to Markdown
- Format each log entry with code blocks for JSON
- Use Markdown syntax for formatting
- Preserve timestamps
- Return formatted Markdown string

### Task 4.5: Implement Filename Generation
- Create function to generate export filename
- Format: "mqtt-log-YYYY-MM-DD.extension"
- Use current date
- Append selected format extension (.txt or .md)

### Task 4.6: Implement File Download Functionality
- Create function to trigger file download
- Create Blob object from formatted log content
- Create temporary anchor element
- Set download attribute with filename
- Trigger click to download
- Clean up temporary element

### Task 4.7: Implement Export Handler
- Create unified export function
- Check selected format
- Call appropriate conversion function (text or markdown)
- Generate filename
- Trigger file download
- Show success message in log panel

---

## Phase 5: Error Handling & Polish

### Task 5.1: Implement Input Validation for Connection
- Add validation for broker URL (required field)
- Show error message if broker URL is empty
- Disable connect button until valid input
- Clear errors on successful connection

### Task 5.2: Implement Input Validation for Subscription
- Add validation for topics input (required field)
- Show error message if topics field is empty
- Validate topic format (basic check)
- Disable subscribe button until valid input
- Clear errors on successful subscription

### Task 5.3: Implement Input Validation for Publishing
- Add validation for publish topic (required field)
- Add validation for payload (required field)
- Show error messages for invalid inputs
- Disable publish button until valid inputs
- Clear errors on successful publish

### Task 5.4: Implement Connection Error Handling
- Handle connection timeout errors
- Handle authentication errors
- Handle network errors
- Display user-friendly error messages in log panel
- Update connection status on error

### Task 5.5: Implement Subscription Error Handling
- Handle invalid topic errors
- Handle not authorized errors
- Handle network errors during subscription
- Display specific error messages in log panel
- Update subscription status on error

### Task 5.6: Implement Publish Error Handling
- Handle publish timeout errors
- Handle not authorized errors
- Handle network errors during publish
- Display specific error messages in log panel
- Indicate publish failure in UI

### Task 5.7: Implement Parser Error Handling
- Handle JSON parsing errors gracefully
- Log raw payload when parsing fails
- Display error indication in log panel
- Prevent UI crashes on parser errors

### Task 5.8: Implement Connection Loss Handling
- Detect unexpected connection loss
- Display reconnection option in UI
- Clear subscription state on disconnect
- Log connection loss event
- Update UI to disconnected state

### Task 5.9: Add Loading States
- Add loading indicator during connection attempt
- Add loading indicator during subscription
- Add loading indicator during publish
- Disable buttons during operations
- Re-enable buttons on completion

### Task 5.10: Implement UI Polish - Button States
- Disable connect button when already connected
- Disable disconnect button when not connected
- Disable subscribe/unsubscribe when not connected
- Disable publish when not connected
- Update button text based on state

### Task 5.11: Implement UI Polish - Visual Feedback
- Add hover effects on buttons
- Add active state styling on buttons
- Add focus states on input fields
- Add transition animations
- Ensure consistent color scheme

### Task 5.12: Implement Responsive Design
- Test layout on different screen sizes
- Add media queries for mobile devices
- Adjust panel layout for small screens
- Ensure buttons remain clickable on touch devices
- Test on various viewport sizes

### Task 5.13: Add Clear Logs Functionality
- Add "Clear Logs" button to log panel
- Implement function to clear log history state
- Clear log panel UI
- Log clear action (optional)
- Confirm before clearing (optional)

### Task 5.14: Implement Keyboard Shortcuts (Optional)
- Add Enter key to connect
- Add Enter key to subscribe
- Add Enter key to publish
- Add Escape key to disconnect
- Document keyboard shortcuts in UI

### Task 5.15: Add Tooltips and Help Text
- Add tooltips for input fields
- Add help text for format selection
- Add example values in placeholders
- Add brief instructions in UI
- Ensure UX is intuitive

---

## Phase 6: Testing & Documentation

### Task 6.1: Manual Testing - Connection Flow
- Test connection to local MQTT broker
- Test connection to remote MQTT broker
- Test connection with valid credentials
- Test connection with invalid credentials
- Test disconnect functionality
- Verify all connection states display correctly

### Task 6.2: Manual Testing - Subscription Flow
- Test subscription to single topic
- Test subscription to multiple topics (semicolon separated)
- Test subscription with wildcard topics
- Test unsubscribe functionality
- Verify subscription list updates correctly

### Task 6.3: Manual Testing - Publish Flow (JSON)
- Test publishing valid JSON
- Test publishing invalid JSON (verify error shown)
- Test publishing empty payload (verify error shown)
- Verify publish logs display correctly
- Verify received messages appear in log panel

### Task 6.4: Manual Testing - Publish Flow (HEX)
- Test publishing valid HEX (with spaces)
- Test publishing valid HEX (without spaces)
- Test publishing invalid HEX (odd characters)
- Test publishing invalid HEX (invalid characters)
- Verify HEX conversion works correctly
- Verify publish logs show byte count

### Task 6.5: Manual Testing - Log Panel
- Verify all log types display correctly
- Verify timestamps are accurate
- Verify JSON syntax highlighting works
- Verify log colors are distinct
- Verify auto-scroll to bottom works
- Test with high message volume (performance)

### Task 6.6: Manual Testing - Log Export
- Test export to .txt format
- Test export to .md format
- Verify exported files contain all logs
- Verify timestamps are preserved
- Verify JSON formatting is preserved
- Verify filename generation works

### Task 6.7: Manual Testing - Error Handling
- Test with invalid broker URL
- Test with network disconnection
- Test with invalid topic formats
- Test with malformed payloads
- Verify error messages are clear
- Verify UI doesn't crash on errors

### Task 6.8: Create README.md
- Document project overview
- Document installation instructions
- Document usage instructions
- Document features
- Document configuration options
- Add screenshots (optional)

### Task 6.9: Create User Guide
- Create step-by-step connection guide
- Create subscription examples
- Create publish examples (JSON and HEX)
- Create log export guide
- Document keyboard shortcuts (if implemented)

### Task 6.10: Code Review & Refactoring
- Review all code for consistency
- Check for code duplication
- Refactor repeated logic into functions
- Ensure proper error handling
- Verify code follows best practices
- Add code comments where needed

### Task 6.11: Performance Testing
- Test with 100+ messages per second
- Monitor UI responsiveness
- Check for memory leaks
- Verify log panel doesn't freeze
- Optimize if performance issues found

### Task 6.12: Cross-Browser Testing
- Test in Chrome
- Test in Firefox
- Test in Edge
- Test in Safari (if available)
- Fix any browser-specific issues

---

## Summary Statistics

- **Total Tasks:** 75
- **Phase 0 (Setup):** 4 tasks
- **Phase 1 (Connection):** 8 tasks
- **Phase 2 (Subscribe/Publish):** 14 tasks
- **Phase 3 (Logs/Parser):** 15 tasks
- **Phase 4 (Export):** 7 tasks
- **Phase 5 (Error Handling):** 15 tasks
- **Phase 6 (Testing & Documentation):** 12 tasks

---

## Task Dependencies

### Critical Path (must be completed in order):
1. Phase 0: All tasks must be completed first
2. Phase 1: Tasks 1.1 → 1.2 → 1.3 → 1.4 → 1.5 → 1.6 → 1.7 → 1.8
3. Phase 2: Depends on Phase 1 completion; tasks can be done in parallel within phase
4. Phase 3: Depends on Phase 2 completion; tasks 3.1-3.8 can be done in parallel
5. Phase 4: Depends on Phase 3 completion
6. Phase 5: Can be done alongside Phase 3 and 4
7. Phase 6: Depends on all feature phases complete

### Parallelizable Tasks:
- UI creation tasks within each phase can be done in parallel
- State management tasks can be done in parallel with UI tasks
- Testing tasks can be done in parallel after implementation
- Documentation tasks can be done alongside implementation

---

## Notes

- Each task is atomic and can be completed independently
- Tasks are ordered logically but some can be done in parallel
- Testing tasks should be performed after implementation
- Documentation can be written alongside development
- Performance testing should be done near the end
- All tasks focus on WHAT needs to be built, not HOW to implement
