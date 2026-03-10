# MQTT Dashboard - Architecture Document

## Document Information

- **Project:** MQTT Dashboard
- **Version:** v0.1
- **Author:** Architect Agent
- **Date:** 2026-02-21
- **Status:** Initial Design

---

## 1. Overview

The MQTT Dashboard is a single-page web application that provides real-time monitoring and interaction with MQTT brokers. The architecture follows a component-based design with clear separation of concerns between UI, state management, MQTT communication, and utility functions.

### 1.1 Architecture Principles

- **Single Responsibility:** Each module has one clear purpose
- **Separation of Concerns:** UI, state, and business logic are separated
- **Event-Driven:** MQTT communication and user actions trigger events
- **State-Based UI:** UI components derive their appearance from application state
- **Minimal Dependencies:** Keep the tech stack simple and lightweight

### 1.2 Technology Stack

- **Build Tool:** Vite
- **Language:** JavaScript (ES6+)
- **MQTT Library:** MQTT.js
- **Styling:** CSS (with potential for utility classes)
- **Runtime:** Modern web browsers (Chrome, Firefox, Edge, Safari)

---

## 2. File Structure

```
mqtt-dashboard/
├── package.json                    # Project dependencies and scripts
├── package-lock.json              # Locked dependency versions
├── vite.config.js                 # Vite configuration
├── index.html                     # Entry HTML file
│
├── src/
│   ├── main.js                    # Application entry point
│   ├── App.js                     # Root component
│   │
│   ├── components/                # UI Components
│   │   ├── ControlPanel.js        # Left panel - connection, subscribe, publish
│   │   ├── LogPanel.js            # Right panel - log display
│   │   ├── ConnectionSection.js   # Broker connection form
│   │   ├── SubscriptionSection.js # Topic subscription form
│   │   ├── PublishSection.js      # Message publish form
│   │   ├── LogEntry.js            # Individual log entry display
│   │   └── ExportControls.js      # Log export controls
│   │
│   ├── stores/                    # State Management
│   │   ├── connectionStore.js     # Connection state
│   │   ├── subscriptionStore.js   # Subscription state
│   │   ├── logStore.js            # Log history state
│   │   └── publishStore.js        # Publish form state
│   │
│   ├── services/                  # Business Logic Services
│   │   ├── mqttService.js         # MQTT client wrapper
│   │   ├── logService.js          # Log entry creation and formatting
│   │   ├── exportService.js       # Log export functionality
│   │   └── validationService.js   # Input validation logic
│   │
│   ├── utils/                     # Utility Functions
│   │   ├── parser.js              # Message payload parser
│   │   ├── hexUtils.js            # HEX conversion utilities
│   │   ├── jsonUtils.js           # JSON validation and formatting
│   │   ├── timestamp.js           # Timestamp formatting
│   │   └── constants.js           # Application constants
│   │
│   ├── styles/                    # CSS Styles
│   │   ├── main.css               # Global styles
│   │   ├── layout.css             # Layout and grid
│   │   ├── components.css         # Component-specific styles
│   │   └── themes.css             # Color schemes and themes
│   │
│   └── assets/                    # Static Assets
│       └── icons/                 # Icon files (if any)
│
├── public/                        # Public static files
│
├── specs/                         # Documentation
│   ├── mqtt_dashboard_prd.md      # Product Requirements Document
│   ├── tasks.md                   # Implementation tasks
│   └── architecture.md            # This document
│
├── agents/                        # AI Agent configurations
│   ├── architect_agent.md
│   ├── coding_agent.md
│   ├── orchestrator.md
│   ├── product_agent.md
│   └── qa_agent.md
│
└── README.md                      # Project documentation
```

---

## 3. Module Responsibilities

### 3.1 Core Application Modules

#### 3.1.1 `main.js` - Application Entry Point

**Responsibilities:**
- Mount the root App component
- Initialize global error handlers
- Set up application-wide configurations
- Import and register global styles

**Key Functions:**
- `initializeApp()` - Bootstrap the application

---

#### 3.1.2 `App.js` - Root Component

**Responsibilities:**
- Manage overall application layout
- Coordinate between ControlPanel and LogPanel
- Handle application-level events
- Provide context for shared state

**Key Functions:**
- `render()` - Render main layout
- `handleGlobalError()` - Handle uncaught errors

---

### 3.2 UI Components

#### 3.2.1 `ControlPanel.js` - Left Panel Container

**Responsibilities:**
- Container for all control sections
- Manage panel layout and spacing
- Coordinate between ConnectionSection, SubscriptionSection, and PublishSection
- Disable/enable sections based on connection state

**Key Functions:**
- `render()` - Render control panel layout
- `updatePanelState()` - Update enabled/disabled state of sections

---

#### 3.2.2 `LogPanel.js` - Right Panel Container

**Responsibilities:**
- Container for log display
- Manage scroll behavior
- Coordinate log rendering
- Handle export controls
- Manage clear logs functionality

**Key Functions:**
- `render()` - Render log panel layout
- `autoScroll()` - Auto-scroll to latest log entry
- `handleExport()` - Trigger log export
- `handleClear()` - Clear all logs

---

#### 3.2.3 `ConnectionSection.js` - Broker Connection Form

**Responsibilities:**
- Render connection form inputs
- Handle connect/disconnect button clicks
- Display connection status
- Validate connection inputs
- Show loading states during connection

**Key Functions:**
- `render()` - Render connection form
- `handleConnect()` - Validate and initiate connection
- `handleDisconnect()` - Disconnect from broker
- `validateInputs()` - Validate broker URL and credentials

**State Dependencies:**
- `connectionStore.isConnected`
- `connectionStore.brokerUrl`
- `connectionStore.username`
- `connectionStore.password`

---

#### 3.2.4 `SubscriptionSection.js` - Topic Subscription Form

**Responsibilities:**
- Render subscription form inputs
- Handle subscribe/unsubscribe button clicks
- Display active subscriptions list
- Validate topic inputs
- Parse multiple topics from input

**Key Functions:**
- `render()` - Render subscription form
- `handleSubscribe()` - Subscribe to topics
- `handleUnsubscribe()` - Unsubscribe from topics
- `parseTopics()` - Parse semicolon-separated topics
- `validateTopics()` - Validate topic format

**State Dependencies:**
- `connectionStore.isConnected`
- `subscriptionStore.subscribedTopics`
- `subscriptionStore.inputTopics`

---

#### 3.2.5 `PublishSection.js` - Message Publish Form

**Responsibilities:**
- Render publish form inputs
- Handle format selection (JSON/HEX)
- Handle publish button click
- Validate publish inputs
- Show format-specific validation errors

**Key Functions:**
- `render()` - Render publish form
- `handlePublish()` - Publish message
- `handleFormatChange()` - Switch between JSON/HEX format
- `validatePayload()` - Validate payload based on selected format

**State Dependencies:**
- `connectionStore.isConnected`
- `publishStore.topic`
- `publishStore.payload`
- `publishStore.format` (JSON or HEX)

---

#### 3.2.6 `LogEntry.js` - Individual Log Entry Display

**Responsibilities:**
- Render single log entry
- Apply type-specific styling
- Format timestamps
- Display parsed JSON with syntax highlighting
- Handle different log entry types

**Key Functions:**
- `render()` - Render log entry
- `formatTimestamp()` - Format entry timestamp
- `applySyntaxHighlighting()` - Apply JSON syntax highlighting
- `getLogTypeClass()` - Get CSS class for log type

---

#### 3.2.7 `ExportControls.js` - Log Export Controls

**Responsibilities:**
- Render export format selector
- Handle save logs button click
- Display export status

**Key Functions:**
- `render()` - Render export controls
- `handleSaveLogs()` - Trigger export
- `handleFormatChange()` - Change export format

**State Dependencies:**
- `logStore.exportFormat` (txt or md)

---

### 3.3 State Management Modules

#### 3.3.1 `connectionStore.js` - Connection State

**Responsibilities:**
- Manage connection state
- Store connection credentials
- Track connection status
- Notify subscribers of state changes

**State Structure:**
```javascript
{
  isConnected: boolean,        // Connection status
  isConnecting: boolean,        // Connection in progress
  brokerUrl: string,           // MQTT broker URL
  username: string,            // Optional username
  password: string,            // Optional password
  lastError: string | null,    // Last connection error
  connectionId: string | null  // Unique connection identifier
}
```

**Key Functions:**
- `setConnecting()` - Set connecting state
- `setConnected()` - Set connected state
- `setDisconnected()` - Set disconnected state
- `setError()` - Set connection error
- `updateCredentials()` - Update connection credentials
- `subscribe()` - Subscribe to state changes
- `getState()` - Get current state

---

#### 3.3.2 `subscriptionStore.js` - Subscription State

**Responsibilities:**
- Manage subscribed topics list
- Track subscription status per topic
- Store topic input value
- Notify subscribers of changes

**State Structure:**
```javascript
{
  subscribedTopics: Array<{
    topic: string,
    qos: number,
    status: 'subscribed' | 'pending' | 'failed'
  }>,
  inputTopics: string,         // Raw input string
  isSubscribing: boolean,       // Subscription in progress
  lastError: string | null      // Last subscription error
}
```

**Key Functions:**
- `addTopic()` - Add topic to subscription list
- `removeTopic()` - Remove topic from subscription list
- `updateTopicStatus()` - Update topic subscription status
- `setSubscribing()` - Set subscribing state
- `setInputTopics()` - Update input topics string
- `clearAll()` - Clear all subscriptions
- `subscribe()` - Subscribe to state changes
- `getState()` - Get current state

---

#### 3.3.3 `logStore.js` - Log History State

**Responsibilities:**
- Store all log entries
- Manage log history
- Provide log filtering and querying
- Notify subscribers of new logs

**State Structure:**
```javascript
{
  logs: Array<{
    id: string,                 // Unique log entry ID
    timestamp: string,          // Formatted timestamp [HH:MM:SS]
    type: 'connection' | 'subscription' | 'publish' | 'received' | 'error',
    topic: string | null,       // Topic if applicable
    message: string,            // Log message
    rawPayload: string | null,  // Raw payload for received messages
    parsedPayload: object | null, // Parsed JSON payload
    format: string | null       // Format info (JSON/HEX) for publish logs
  }>,
  exportFormat: 'txt' | 'md',   // Selected export format
  maxLogs: number               // Maximum logs to keep (for performance)
}
```

**Key Functions:**
- `addLog()` - Add new log entry
- `clearLogs()` - Clear all logs
- `getLogs()` - Get all logs
- `getLogsByType()` - Filter logs by type
- `setExportFormat()` - Set export format
- `subscribe()` - Subscribe to state changes
- `getState()` - Get current state

---

#### 3.3.4 `publishStore.js` - Publish Form State

**Responsibilities:**
- Manage publish form inputs
- Track selected format
- Store publish history
- Notify subscribers of changes

**State Structure:**
```javascript
{
  topic: string,                // Publish topic
  payload: string,              // Message payload
  format: 'JSON' | 'HEX',      // Selected format
  isPublishing: boolean,        // Publish in progress
  lastError: string | null,     // Last publish error
  history: Array<{              // Recent publish history
    topic: string,
    payload: string,
    format: string,
    timestamp: string
  }>
}
```

**Key Functions:**
- `setTopic()` - Update topic
- `setPayload()` - Update payload
- `setFormat()` - Update format selection
- `setPublishing()` - Set publishing state
- `setError()` - Set publish error
- `addToHistory()` - Add to publish history
- `subscribe()` - Subscribe to state changes
- `getState()` - Get current state

---

### 3.4 Business Logic Services

#### 3.4.1 `mqttService.js` - MQTT Client Wrapper

**Responsibilities:**
- Wrap MQTT.js client functionality
- Manage MQTT connection lifecycle
- Handle MQTT events
- Provide high-level methods for MQTT operations
- Map MQTT events to application events

**Key Functions:**
- `connect(brokerUrl, options)` - Connect to broker
- `disconnect()` - Disconnect from broker
- `subscribe(topics, qos)` - Subscribe to topics
- `unsubscribe(topics)` - Unsubscribe from topics
- `publish(topic, payload, options)` - Publish message
- `on(event, callback)` - Register event handler
- `off(event, callback)` - Remove event handler
- `isConnected()` - Check connection status

**Events Emitted:**
- `connect` - Connection established
- `error` - Connection error
- `close` - Connection closed
- `offline` - Client went offline
- `message` - Message received

---

#### 3.4.2 `logService.js` - Log Entry Creation and Formatting

**Responsibilities:**
- Create log entries with proper structure
- Format log messages
- Generate timestamps
- Apply log type-specific formatting
- Format JSON for display

**Key Functions:**
- `createConnectionLog(type, brokerUrl, error)` - Create connection log
- `createSubscriptionLog(type, topic, error)` - Create subscription log
- `createPublishLog(topic, format, payload)` - Create publish log
- `createReceivedLog(topic, rawPayload, parsedPayload)` - Create received log
- `createErrorLog(message, context)` - Create error log
- `formatTimestamp()` - Generate formatted timestamp
- `formatJsonForDisplay()` - Format JSON with syntax highlighting

---

#### 3.4.3 `exportService.js` - Log Export Functionality

**Responsibilities:**
- Convert log history to export format
- Generate export filenames
- Trigger file download
- Handle different export formats (txt, md)

**Key Functions:**
- `exportToText(logs)` - Convert logs to plain text
- `exportToMarkdown(logs)` - Convert logs to Markdown
- `generateFilename(format)` - Generate export filename
- `downloadFile(content, filename)` - Trigger file download
- `exportLogs(logs, format)` - Unified export function

---

#### 3.4.4 `validationService.js` - Input Validation Logic

**Responsibilities:**
- Validate connection inputs
- Validate subscription inputs
- Validate publish inputs
- Validate JSON payloads
- Validate HEX payloads
- Provide user-friendly error messages

**Key Functions:**
- `validateBrokerUrl(url)` - Validate broker URL
- `validateTopics(topics)` - Validate topic list
- `validatePublishTopic(topic)` - Validate publish topic
- `validateJsonPayload(payload)` - Validate JSON payload
- `validateHexPayload(payload)` - Validate HEX payload
- `isValidTopic(topic)` - Check topic format validity

---

### 3.5 Utility Functions

#### 3.5.1 `parser.js` - Message Payload Parser

**Responsibilities:**
- Parse MQTT message payloads
- Attempt JSON parsing
- Handle parsing failures gracefully
- Return structured output

**Key Functions:**
- `parse(topic, payload)` - Parse payload and return structured result

**Return Structure:**
```javascript
{
  success: boolean,
  data: object | null,    // Parsed JSON if successful
  raw: string,           // Raw payload
  error: string | null   // Error message if failed
}
```

---

#### 3.5.2 `hexUtils.js` - HEX Conversion Utilities

**Responsibilities:**
- Validate HEX strings
- Remove spaces from HEX
- Convert HEX to Buffer
- Format HEX for display

**Key Functions:**
- `validateHex(hexString)` - Validate HEX format
- `removeSpaces(hexString)` - Remove spaces from HEX
- `hexToBuffer(hexString)` - Convert HEX to Buffer
- `formatHexForDisplay(hexString)` - Format HEX with spaces
- `getByteCount(hexString)` - Calculate byte count

---

#### 3.5.3 `jsonUtils.js` - JSON Validation and Formatting

**Responsibilities:**
- Validate JSON strings
- Format JSON for display
- Apply syntax highlighting
- Handle JSON errors

**Key Functions:**
- `isValidJson(jsonString)` - Validate JSON format
- `formatJson(jsonObject)` - Format JSON with indentation
- `highlightJson(jsonObject)` - Apply syntax highlighting
- `parseJson(jsonString)` - Parse JSON with error handling

---

#### 3.5.4 `timestamp.js` - Timestamp Formatting

**Responsibilities:**
- Generate formatted timestamps
- Handle timezone considerations
- Provide consistent timestamp format

**Key Functions:**
- `getTimestamp()` - Get current timestamp in [HH:MM:SS] format
- `getFullTimestamp()` - Get full timestamp with date
- `formatDate(date)` - Format date object

---

#### 3.5.5 `constants.js` - Application Constants

**Responsibilities:**
- Define application-wide constants
- Centralize configuration values
- Provide default values

**Constants:**
```javascript
{
  LOG_TYPES: {
    CONNECTION: 'connection',
    SUBSCRIPTION: 'subscription',
    PUBLISH: 'publish',
    RECEIVED: 'received',
    ERROR: 'error'
  },
  PUBLISH_FORMATS: {
    JSON: 'JSON',
    HEX: 'HEX'
  },
  EXPORT_FORMATS: {
    TXT: 'txt',
    MD: 'md'
  },
  MAX_LOGS: 1000,
  DEFAULT_QOS: 0,
  COLORS: {
    // Color definitions for syntax highlighting
  }
}
```

---

### 3.6 Styles Modules

#### 3.6.1 `main.css` - Global Styles

**Responsibilities:**
- Reset and base styles
- Global typography
- CSS variables and theming
- Utility classes

---

#### 3.6.2 `layout.css` - Layout Styles

**Responsibilities:**
- Two-panel grid layout
- Responsive breakpoints
- Panel sizing and spacing
- Scroll behavior

---

#### 3.6.3 `components.css` - Component Styles

**Responsibilities:**
- Component-specific styles
- Form input styling
- Button styling
- Log entry styling
- JSON syntax highlighting colors

---

#### 3.6.4 `themes.css` - Color Schemes

**Responsibilities:**
- Color palette definitions
- Theme variables
- Log type color coding

---

## 4. State Model

### 4.1 State Architecture Overview

The application uses a centralized state management pattern with multiple specialized stores. Each store manages a specific domain of state and provides subscription mechanisms for components to react to state changes.

### 4.2 State Flow Diagram

```mermaid
graph TD
    A[User Action] --> B[Component Handler]
    B --> C{Action Type}
    C -->|Connection| D[connectionStore]
    C -->|Subscription| E[subscriptionStore]
    C -->|Publish| F[publishStore]
    C -->|Log Export| G[logStore]
    
    D --> H[mqttService]
    H --> I[MQTT Broker]
    I --> H
    H --> J[logService]
    
    E --> H
    F --> H
    
    J --> G
    
    D --> K[Component Re-render]
    E --> K
    F --> K
    G --> K
```

### 4.3 State Stores

#### 4.3.1 Connection Store

**State:**
```javascript
{
  isConnected: false,
  isConnecting: false,
  brokerUrl: '',
  username: '',
  password: '',
  lastError: null,
  connectionId: null
}
```

**State Transitions:**

| Current State | Action | Next State |
|--------------|--------|------------|
| disconnected | connect() | connecting |
| connecting | success | connected |
| connecting | error | disconnected |
| connected | disconnect() | disconnected |
| connected | connection lost | disconnected |

**Subscribers:**
- ConnectionSection
- ControlPanel
- SubscriptionSection
- PublishSection

---

#### 4.3.2 Subscription Store

**State:**
```javascript
{
  subscribedTopics: [],
  inputTopics: '',
  isSubscribing: false,
  lastError: null
}
```

**State Transitions:**

| Current State | Action | Next State |
|--------------|--------|------------|
| idle | subscribe() | subscribing |
| subscribing | success | subscribed |
| subscribing | error | idle |
| subscribed | unsubscribe() | unsubscribing |
| unsubscribing | success | idle |

**Subscribers:**
- SubscriptionSection
- ControlPanel

---

#### 4.3.3 Log Store

**State:**
```javascript
{
  logs: [],
  exportFormat: 'txt',
  maxLogs: 1000
}
```

**State Operations:**

| Operation | Effect |
|-----------|--------|
| addLog() | Append new log entry |
| clearLogs() | Remove all logs |
| setExportFormat() | Change export format |
| getLogs() | Retrieve all logs |
| getLogsByType() | Filter logs by type |

**Subscribers:**
- LogPanel
- LogEntry (via LogPanel)
- ExportControls

---

#### 4.3.4 Publish Store

**State:**
```javascript
{
  topic: '',
  payload: '',
  format: 'JSON',
  isPublishing: false,
  lastError: null,
  history: []
}
```

**State Transitions:**

| Current State | Action | Next State |
|--------------|--------|------------|
| idle | publish() | publishing |
| publishing | success | idle |
| publishing | error | idle |

**Subscribers:**
- PublishSection
- ControlPanel

---

### 4.4 State Synchronization

**Rules:**
1. Connection state affects subscription and publish capabilities
2. All MQTT operations require active connection
3. Logs are appended chronologically
4. State updates trigger component re-renders
5. Error states are cleared on new actions

**Dependencies:**
- Subscription operations depend on `connectionStore.isConnected`
- Publish operations depend on `connectionStore.isConnected`
- All operations log to `logStore`

---

## 5. Event Flow

### 5.1 Event Flow Overview

The application follows an event-driven architecture where user actions and MQTT events trigger a chain of operations through components, stores, services, and back to the UI.

### 5.2 User Action Event Flows

#### 5.2.1 Connection Flow

```mermaid
sequenceDiagram
    participant User
    participant ConnectionSection
    participant connectionStore
    participant mqttService
    participant logService
    participant logStore
    participant LogPanel

    User->>ConnectionSection: Click Connect
    ConnectionSection->>ConnectionSection: Validate Inputs
    ConnectionSection->>connectionStore: setConnecting(true)
    connectionStore->>ConnectionSection: State Update
    ConnectionSection->>mqttService: connect(url, options)
    mqttService->>mqttService: Establish MQTT Connection
    
    alt Connection Success
        mqttService->>mqttService: Emit 'connect' event
        mqttService->>connectionStore: setConnected()
        connectionStore->>ConnectionSection: State Update
        connectionStore->>logService: Create connection log
        logService->>logStore: addLog()
        logStore->>LogPanel: State Update
        LogPanel->>LogPanel: Render new log entry
    else Connection Error
        mqttService->>mqttService: Emit 'error' event
        mqttService->>connectionStore: setError(error)
        connectionStore->>ConnectionSection: State Update
        connectionStore->>logService: Create error log
        logService->>logStore: addLog()
        logStore->>LogPanel: State Update
    end
```

**Event Sequence:**

1. **User Action:** User clicks Connect button
2. **Component Handler:** ConnectionSection validates inputs
3. **State Update:** connectionStore.setConnecting(true)
4. **Service Call:** mqttService.connect(brokerUrl, options)
5. **MQTT Operation:** Establish connection to broker
6. **Event Handling:**
   - On success: Emit 'connect' event
   - On error: Emit 'error' event
7. **State Update:** connectionStore updates based on event
8. **Log Creation:** logService creates connection log
9. **Log Storage:** logStore.addLog()
10. **UI Update:** LogPanel renders new log entry

---

#### 5.2.2 Disconnection Flow

```mermaid
sequenceDiagram
    participant User
    participant ConnectionSection
    participant connectionStore
    participant mqttService
    participant subscriptionStore
    participant logService
    participant logStore
    participant LogPanel

    User->>ConnectionSection: Click Disconnect
    ConnectionSection->>mqttService: disconnect()
    mqttService->>mqttService: Close MQTT Connection
    mqttService->>mqttService: Emit 'close' event
    mqttService->>connectionStore: setDisconnected()
    connectionStore->>ConnectionSection: State Update
    connectionStore->>subscriptionStore: clearAll()
    subscriptionStore->>SubscriptionSection: State Update
    connectionStore->>logService: Create disconnect log
    logService->>logStore: addLog()
    logStore->>LogPanel: State Update
```

**Event Sequence:**

1. **User Action:** User clicks Disconnect button
2. **Service Call:** mqttService.disconnect()
3. **MQTT Operation:** Close connection
4. **Event Emission:** Emit 'close' event
5. **State Update:** connectionStore.setDisconnected()
6. **State Cleanup:** subscriptionStore.clearAll()
7. **Log Creation:** logService creates disconnect log
8. **Log Storage:** logStore.addLog()
9. **UI Update:** LogPanel renders new log entry

---

#### 5.2.3 Subscription Flow

```mermaid
sequenceDiagram
    participant User
    participant SubscriptionSection
    participant validationService
    participant subscriptionStore
    participant mqttService
    participant logService
    participant logStore
    participant LogPanel

    User->>SubscriptionSection: Enter topics and click Subscribe
    SubscriptionSection->>SubscriptionSection: parseTopics()
    SubscriptionSection->>validationService: validateTopics()
    
    alt Validation Success
        validationService->>SubscriptionSection: Return valid topics
        SubscriptionSection->>subscriptionStore: setSubscribing(true)
        subscriptionStore->>SubscriptionSection: State Update
        SubscriptionSection->>mqttService: subscribe(topics)
        
        loop For each topic
            mqttService->>mqttService: Subscribe to topic
            
            alt Subscription Success
                mqttService->>subscriptionStore: addTopic(topic)
                mqttService->>logService: Create subscription success log
                logService->>logStore: addLog()
                logStore->>LogPanel: State Update
            else Subscription Error
                mqttService->>subscriptionStore: updateTopicStatus(topic, failed)
                mqttService->>logService: Create subscription error log
                logService->>logStore: addLog()
                logStore->>LogPanel: State Update
            end
        end
        
        subscriptionStore->>subscriptionStore: setSubscribing(false)
    else Validation Error
        validationService->>SubscriptionSection: Return error
        SubscriptionSection->>logService: Create validation error log
        logService->>logStore: addLog()
        logStore->>LogPanel: State Update
    end
```

**Event Sequence:**

1. **User Action:** User enters topics and clicks Subscribe
2. **Input Parsing:** Parse semicolon-separated topics
3. **Validation:** validationService.validateTopics()
4. **State Update:** subscriptionStore.setSubscribing(true)
5. **Service Call:** mqttService.subscribe(topics)
6. **Loop:** For each topic
   - Subscribe to topic
   - On success: subscriptionStore.addTopic(), create success log
   - On error: update topic status, create error log
7. **State Update:** subscriptionStore.setSubscribing(false)
8. **UI Update:** LogPanel renders log entries

---

#### 5.2.4 Publish Flow (JSON)

```mermaid
sequenceDiagram
    participant User
    participant PublishSection
    participant validationService
    participant publishStore
    participant mqttService
    participant logService
    participant logStore
    participant LogPanel

    User->>PublishSection: Enter topic, payload, click Publish
    PublishSection->>validationService: validateJsonPayload()
    
    alt Validation Success
        validationService->>PublishSection: Return valid JSON
        PublishSection->>publishStore: setPublishing(true)
        publishStore->>PublishSection: State Update
        PublishSection->>PublishSection: Convert JSON to UTF-8 Buffer
        PublishSection->>mqttService: publish(topic, buffer)
        
        alt Publish Success
            mqttService->>publishStore: addToHistory(topic, payload, JSON)
            mqttService->>logService: Create publish success log
            logService->>logStore: addLog()
            logStore->>LogPanel: State Update
        else Publish Error
            mqttService->>publishStore: setError(error)
            mqttService->>logService: Create publish error log
            logService->>logStore: addLog()
            logStore->>LogPanel: State Update
        end
        
        publishStore->>publishStore: setPublishing(false)
    else Validation Error
        validationService->>PublishSection: Return error
        PublishSection->>logService: Create validation error log
        logService->>logStore: addLog()
        logStore->>LogPanel: State Update
    end
```

**Event Sequence:**

1. **User Action:** User enters topic, payload, clicks Publish
2. **Validation:** validationService.validateJsonPayload()
3. **State Update:** publishStore.setPublishing(true)
4. **Conversion:** Convert JSON string to UTF-8 Buffer
5. **Service Call:** mqttService.publish(topic, buffer)
6. **Event Handling:**
   - On success: Add to history, create success log
   - On error: Set error, create error log
7. **State Update:** publishStore.setPublishing(false)
8. **UI Update:** LogPanel renders log entry

---

#### 5.2.5 Publish Flow (HEX)

```mermaid
sequenceDiagram
    participant User
    participant PublishSection
    participant hexUtils
    participant validationService
    participant publishStore
    participant mqttService
    participant logService
    participant logStore
    participant LogPanel

    User->>PublishSection: Enter topic, HEX payload, click Publish
    PublishSection->>hexUtils: removeSpaces()
    PublishSection->>validationService: validateHexPayload()
    
    alt Validation Success
        validationService->>PublishSection: Return valid HEX
        PublishSection->>publishStore: setPublishing(true)
        publishStore->>PublishSection: State Update
        PublishSection->>hexUtils: hexToBuffer()
        hexUtils->>PublishSection: Return binary buffer
        PublishSection->>mqttService: publish(topic, buffer)
        
        alt Publish Success
            mqttService->>publishStore: addToHistory(topic, payload, HEX)
            mqttService->>logService: Create publish success log with byte count
            logService->>logStore: addLog()
            logStore->>LogPanel: State Update
        else Publish Error
            mqttService->>publishStore: setError(error)
            mqttService->>logService: Create publish error log
            logService->>logStore: addLog()
            logStore->>LogPanel: State Update
        end
        
        publishStore->>publishStore: setPublishing(false)
    else Validation Error
        validationService->>PublishSection: Return error
        PublishSection->>logService: Create validation error log
        logService->>logStore: addLog()
        logStore->>LogPanel: State Update
    end
```

**Event Sequence:**

1. **User Action:** User enters topic, HEX payload, clicks Publish
2. **Preprocessing:** hexUtils.removeSpaces()
3. **Validation:** validationService.validateHexPayload()
4. **State Update:** publishStore.setPublishing(true)
5. **Conversion:** hexUtils.hexToBuffer() → binary buffer
6. **Service Call:** mqttService.publish(topic, buffer)
7. **Event Handling:**
   - On success: Add to history, create success log with byte count
   - On error: Set error, create error log
8. **State Update:** publishStore.setPublishing(false)
9. **UI Update:** LogPanel renders log entry

---

### 5.3 MQTT Event Flows

#### 5.3.1 Message Received Flow

```mermaid
sequenceDiagram
    participant MQTTBroker
    participant mqttService
    participant parser
    participant logService
    participant logStore
    participant LogPanel

    MQTTBroker->>mqttService: Message on subscribed topic
    mqttService->>mqttService: Emit 'message' event
    mqttService->>parser: parse(topic, payload)
    
    alt Parse Success
        parser->>parser: JSON.parse(payload)
        parser->>logService: Create received log with parsed JSON
    else Parse Failure
        parser->>parser: Return raw payload
        parser->>logService: Create received log with raw payload
    end
    
    logService->>logStore: addLog()
    logStore->>LogPanel: State Update
    LogPanel->>LogPanel: Render new log entry
    LogPanel->>LogPanel: Auto-scroll to bottom
```

**Event Sequence:**

1. **MQTT Event:** Message received on subscribed topic
2. **Event Emission:** mqttService emits 'message' event
3. **Parsing:** parser.parse(topic, payload)
4. **Parse Handling:**
   - On success: Parse JSON, create log with parsed data
   - On failure: Create log with raw payload
5. **Log Storage:** logStore.addLog()
6. **UI Update:** LogPanel renders new entry
7. **Scroll:** Auto-scroll to bottom of log panel

---

#### 5.3.2 Connection Lost Flow

```mermaid
sequenceDiagram
    participant MQTTBroker
    participant mqttService
    participant connectionStore
    participant subscriptionStore
    participant logService
    participant logStore
    participant LogPanel

    MQTTBroker->>mqttService: Connection lost
    mqttService->>mqttService: Emit 'offline' event
    mqttService->>connectionStore: setDisconnected()
    connectionStore->>ConnectionSection: State Update
    connectionStore->>subscriptionStore: clearAll()
    subscriptionStore->>SubscriptionSection: State Update
    connectionStore->>logService: Create connection lost log
    logService->>logStore: addLog()
    logStore->>LogPanel: State Update
```

**Event Sequence:**

1. **MQTT Event:** Connection lost
2. **Event Emission:** mqttService emits 'offline' event
3. **State Update:** connectionStore.setDisconnected()
4. **State Cleanup:** subscriptionStore.clearAll()
5. **Log Creation:** logService creates connection lost log
6. **Log Storage:** logStore.addLog()
7. **UI Update:** LogPanel renders new log entry

---

### 5.4 Log Export Flow

```mermaid
sequenceDiagram
    participant User
    participant ExportControls
    participant logStore
    participant exportService
    participant FileDownload

    User->>ExportControls: Select export format
    ExportControls->>logStore: setExportFormat(format)
    User->>ExportControls: Click Save Logs
    ExportControls->>logStore: getLogs()
    logStore->>ExportControls: Return all logs
    ExportControls->>exportService: exportLogs(logs, format)
    
    alt Format is TXT
        exportService->>exportService: exportToText(logs)
    else Format is MD
        exportService->>exportService: exportToMarkdown(logs)
    end
    
    exportService->>exportService: generateFilename(format)
    exportService->>FileDownload: downloadFile(content, filename)
    FileDownload->>User: File downloaded
```

**Event Sequence:**

1. **User Action:** User selects export format
2. **State Update:** logStore.setExportFormat(format)
3. **User Action:** User clicks Save Logs
4. **Log Retrieval:** logStore.getLogs()
5. **Export Processing:** exportService.exportLogs(logs, format)
6. **Format Conversion:**
   - TXT: exportToText(logs)
   - MD: exportToMarkdown(logs)
7. **Filename Generation:** generateFilename(format)
8. **File Download:** downloadFile(content, filename)
9. **Result:** File downloaded to user's machine

---

### 5.5 Error Handling Flow

```mermaid
sequenceDiagram
    participant Component
    participant Service
    participant logService
    participant logStore
    participant LogPanel
    participant User

    Component->>Service: Perform operation
    Service->>Service: Error occurs
    Service->>logService: Create error log with context
    logService->>logStore: addLog()
    logStore->>LogPanel: State Update
    LogPanel->>LogPanel: Render error log (red styling)
    Service->>Component: Return error
    Component->>Component: Update error state
    Component->>User: Display error message
```

**Event Sequence:**

1. **Operation:** Component calls service
2. **Error:** Service encounters error
3. **Log Creation:** logService creates error log with context
4. **Log Storage:** logStore.addLog()
5. **UI Update:** LogPanel renders error log with red styling
6. **Error Propagation:** Service returns error to component
7. **State Update:** Component updates error state
8. **User Feedback:** Component displays error message to user

---

## 6. Data Flow Diagrams

### 6.1 Overall Data Flow

```mermaid
graph LR
    A[User Actions] --> B[UI Components]
    B --> C[State Stores]
    C --> D[Services]
    D --> E[MQTT Broker]
    E --> D
    D --> F[Log Service]
    F --> C
    C --> B
    B --> G[User Display]
```

### 6.2 Connection Data Flow

```mermaid
graph LR
    A[User Input] --> B[ConnectionSection]
    B --> C[connectionStore]
    C --> D[mqttService]
    D --> E[MQTT Broker]
    E --> D
    D --> F[logService]
    F --> G[logStore]
    G --> H[LogPanel]
```

### 6.3 Message Processing Data Flow

```mermaid
graph LR
    A[MQTT Broker] --> B[mqttService]
    B --> C[parser]
    C --> D[logService]
    D --> E[logStore]
    E --> F[LogPanel]
    F --> G[User Display]
```

---

## 7. Component Interaction Patterns

### 7.1 Component-Store Pattern

All components follow a consistent pattern for state management:

1. **Subscribe:** Component subscribes to relevant store(s) on mount
2. **Render:** Component renders based on current state
3. **Action:** Component calls store methods to update state
4. **Update:** Store notifies subscribers of state changes
5. **Re-render:** Component re-renders with new state

### 7.2 Service Layer Pattern

Services encapsulate business logic and external interactions:

1. **Input Validation:** Validate inputs before processing
2. **Operation Execution:** Perform the requested operation
3. **Error Handling:** Catch and handle errors appropriately
4. **Logging:** Log operations and results
5. **State Update:** Update state stores with results
6. **Return:** Return result or error to caller

### 7.3 Event Handling Pattern

MQTT events follow a consistent pattern:

1. **Event Emission:** mqttService emits events
2. **Event Listener:** Components/services listen for events
3. **State Update:** Update relevant state stores
4. **Log Creation:** Create log entries for events
5. **UI Update:** Trigger UI updates based on state changes

---

## 8. Performance Considerations

### 8.1 Log Management

- **Log Limiting:** Store maximum of 1000 logs to prevent memory issues
- **Log Pruning:** Remove oldest logs when limit is reached
- **Efficient Rendering:** Use virtual scrolling for large log lists
- **Batch Updates:** Batch multiple log updates for better performance

### 8.2 Message Handling

- **Async Processing:** Process messages asynchronously
- **Debounce UI Updates:** Debounce rapid UI updates
- **Optimized Parsing:** Cache parsed results where possible
- **Memory Management:** Clean up old message data

### 8.3 State Updates

- **Minimal Re-renders:** Only re-render affected components
- **State Batching:** Batch multiple state updates
- **Efficient Subscriptions:** Unsubscribe from unused stores
- **Optimized Comparisons:** Use efficient state comparison

---

## 9. Security Considerations

### 9.1 Credential Handling

- **In-Memory Only:** Credentials stored in memory only
- **No Persistence:** No credentials saved to localStorage or cookies
- **Clear on Disconnect:** Clear credentials on disconnect
- **Secure Transmission:** Use TLS/SSL for MQTT connections (future)

### 9.2 Input Validation

- **Server-Side Validation:** Validate all inputs before processing
- **XSS Prevention:** Sanitize user inputs before display
- **Topic Validation:** Validate MQTT topic format
- **Payload Validation:** Validate payload format and size

### 9.3 Error Messages

- **User-Friendly:** Display user-friendly error messages
- **No Sensitive Data:** Avoid exposing sensitive data in errors
- **Logging:** Log detailed errors for debugging
- **Rate Limiting:** Limit error logging to prevent log spam

---

## 10. Extensibility Points

### 10.1 Parser Extension

The parser module can be extended to support:
- Custom parsing logic for specific topics
- Binary payload decoding
- Schema-based validation
- Device-specific message formats

### 10.2 Log Export Extension

The export service can be extended to support:
- Additional export formats (CSV, JSON, XML)
- Custom export templates
- Filtering options for export
- Scheduled exports

### 10.3 UI Extension

The UI can be extended with:
- Additional panels (topic tree, message details)
- Custom themes
- Plugin system for custom components
- Advanced filtering and search

### 10.4 Backend Integration

The architecture supports future backend integration:
- WebSocket relay for MQTT
- REST API for configuration
- Authentication and authorization
- Historical message storage

---

## 11. Testing Strategy

### 11.1 Unit Testing

- **Store Testing:** Test state updates and subscriptions
- **Service Testing:** Test business logic in isolation
- **Utility Testing:** Test utility functions
- **Parser Testing:** Test payload parsing

### 11.2 Integration Testing

- **Component Integration:** Test component-store interactions
- **Service Integration:** Test service-MQTT interactions
- **Flow Testing:** Test complete user flows

### 11.3 End-to-End Testing

- **User Flows:** Test complete user workflows
- **MQTT Integration:** Test with real MQTT broker
- **Browser Testing:** Test across different browsers

---

## 12. Deployment Considerations

### 12.1 Build Process

- **Vite Build:** Use Vite for optimized production build
- **Code Splitting:** Implement code splitting for better performance
- **Asset Optimization:** Optimize images and other assets
- **Minification:** Minify JavaScript and CSS

### 12.2 Hosting Options

- **Static Hosting:** Deploy to any static hosting service
- **CDN:** Use CDN for faster delivery
- **Docker:** Containerize for easy deployment
- **Serverless:** Deploy to serverless platforms

### 12.3 Configuration

- **Environment Variables:** Use environment variables for configuration
- **Build-time Config:** Configure at build time
- **Runtime Config:** Support runtime configuration

---

## 13. Future Enhancements

### 13.1 Planned Features

- Topic tree viewer
- Message filtering and search
- Save connection profiles
- Dark mode
- Binary message visualization
- Custom parser plugins
- Message replay
- Historical message storage

### 13.2 Architecture Evolution

The architecture is designed to support:
- Addition of new components
- Integration of backend services
- Enhanced state management (Redux, Vuex)
- Advanced routing and navigation
- Real-time collaboration features

---

## 14. Conclusion

This architecture document provides a comprehensive blueprint for building the MQTT Dashboard application. The modular design, clear separation of concerns, and event-driven architecture ensure maintainability, scalability, and extensibility.

### 14.1 Key Architectural Decisions

1. **Component-Based UI:** Modular, reusable components
2. **Centralized State:** Specialized stores for different domains
3. **Service Layer:** Encapsulated business logic
4. **Event-Driven:** Reactive to MQTT and user events
5. **Minimal Dependencies:** Lightweight, focused tech stack

### 14.2 Next Steps

1. Review and approve this architecture
2. Begin implementation following the defined structure
3. Implement components in priority order
4. Test each module independently
5. Integrate and test the complete system

---

## Appendix A: Component Dependency Graph

```mermaid
graph TD
    A[App.js] --> B[ControlPanel.js]
    A --> C[LogPanel.js]
    
    B --> D[ConnectionSection.js]
    B --> E[SubscriptionSection.js]
    B --> F[PublishSection.js]
    
    C --> G[LogEntry.js]
    C --> H[ExportControls.js]
    
    D --> I[connectionStore]
    E --> I
    E --> J[subscriptionStore]
    F --> I
    F --> K[publishStore]
    
    G --> L[logStore]
    H --> L
    
    I --> M[mqttService]
    J --> M
    K --> M
    
    M --> N[logService]
    L --> N
    
    D --> O[validationService]
    E --> O
    F --> O
    
    F --> P[hexUtils]
    F --> Q[jsonUtils]
    
    N --> R[parser]
    N --> S[timestamp]
    
    style A fill:#e1f5ff
    style I fill:#fff4e1
    style J fill:#fff4e1
    style K fill:#fff4e1
    style L fill:#fff4e1
    style M fill:#ffe1f5
    style N fill:#ffe1f5
    style O fill:#ffe1f5
```

---

## Appendix B: State Store Relationships

```mermaid
graph LR
    A[connectionStore] -->|Enables| B[subscriptionStore]
    A -->|Enables| C[publishStore]
    A -->|Logs to| D[logStore]
    B -->|Logs to| D
    C -->|Logs to| D
    
    style A fill:#ffe1e1
    style B fill:#e1ffe1
    style C fill:#e1ffe1
    style D fill:#e1e1ff
```

---

**End of Architecture Document**
