# Product Requirements Document (PRD)

## Project Name
MQTT Dashboard

## Version
v0.1 (Initial Draft)

## Author
Zhenyi Lai

## Date
2026-02-21

---

# 1. Overview

## 1.1 Purpose
The MQTT Dashboard is a lightweight web-based tool that allows users to connect to an MQTT broker, subscribe to topics, publish messages, and monitor real-time MQTT communication in a structured and human-readable format.

The dashboard is intended for developers, QA engineers, and IoT engineers to debug, monitor, and interact with MQTT systems efficiently.

The system will use:

- **Frontend:** Vite + JavaScript (browser UI)
- **Backend (optional / minimal):** Node.js
- **MQTT communication:** via MQTT client library
- **Message parsing:** parser.js (placeholder initially)

---

# 2. Goals

## 2.1 Primary Goals

- Allow users to connect and disconnect from an MQTT broker
- Allow users to subscribe to one or multiple topics
- Allow users to unsubscribe from topics
- Allow users to publish messages to a topic
- Display all actions and MQTT messages in a real-time log panel
- Convert incoming MQTT messages to JSON using parser.js
- Display parsed JSON in structured and colorful format
- Allow users to export logs to .md or .txt file

## 2.2 Secondary Goals

- Provide clean and simple developer-focused UI
- Provide clear connection and subscription status
- Provide robust error handling and feedback

---

# 3. Non-Goals (Initial Version)

The following features are NOT included in v0.1:

- Persistent database storage
- Authentication management system
- Role-based access control
- Historical message replay
- Advanced filtering or search
- Message editing GUI
- QoS configuration UI (default values used)

---

# 4. Target Users

## 4.1 Primary Users

- IoT developers
- Backend engineers
- QA engineers
- System integrators

## 4.2 Use Cases

- Test MQTT broker connectivity
- Monitor real-time MQTT traffic
- Debug MQTT message payloads
- Publish test messages
- Verify parser output

---

# 5. User Interface Design

## 5.1 Layout Overview

The dashboard consists of two main panels:

```
+----------------------+---------------------------+
| Left Panel           | Right Panel               |
| (Control Panel)     | (Log Panel)              |
|                     |                           |
| Broker Connection   | Logs                     |
| Topic Subscription  | Incoming messages        |
| Publish Message     | Outgoing messages        |
|                     | System actions           |
+----------------------+---------------------------+
```

---

# 6. Functional Requirements

## 6.1 Left Panel – Control Panel

### 6.1.1 Broker Connection Section

**Inputs:**

- Broker URL (required)
- Username (optional)
- Password (optional)

**Buttons:**

- Connect
- Disconnect

**Behavior:**

Connect:

- Establish MQTT connection
- Display success or failure in log panel
- Update connection status

Disconnect:

- Close MQTT connection
- Display status in log panel

---

### 6.1.2 Subscribe Topics Section

**Input:**

- Topics input field
- Multiple topics separated by ";"

Example:

```
sensor/temp;sensor/humidity;device/+/status
```

**Buttons:**

- Subscribe
- Unsubscribe

**Behavior:**

Subscribe:

- Subscribe to all listed topics
- Log each subscription result

Unsubscribe:

- Unsubscribe from listed topics
- Log each unsubscription result

---

### 6.1.3 Publish Section

**Inputs:**

- Publish topic (single topic)
- Message payload (string)

**Format Selection (Checkboxes):**

- JSON (checkbox)
- HEX (checkbox)

Rules:

- Only one format can be selected at a time
- JSON is default selected

**Buttons:**

- Publish

**Behavior:**

If JSON selected:

- Payload is treated as UTF-8 string
- If valid JSON → send as UTF-8 encoded buffer
- If invalid JSON → show validation error in log panel and do not send

If HEX selected:

- Payload is treated as hexadecimal string
- Example input:

```
0A FF 1B 2C
```

or

```
0AFF1B2C
```

System must:

- Remove spaces
- Validate hex format
- Convert HEX string → Binary Buffer

Example:

```
Input HEX: 0AFF1B2C

Converted Buffer:
Buffer.from("0AFF1B2C", "hex")
```

- Send binary buffer via MQTT publish
- Log both HEX input and buffer length

Example log:

```
[10:22:01] PUBLISHED topic: device/raw
Format: HEX
Bytes: 4
HEX: 0AFF1B2C
```

Common validation errors:

- Odd number of HEX characters
- Invalid HEX characters
- Empty payload

Errors must be shown in log panel.

---

**Inputs:**

- Publish topic (single topic)
- Message payload (string or JSON)

**Button:**

- Publish

**Behavior:**

- Publish message to broker
- Log publish action
- Display payload in log panel

---

# 7. Right Panel – Log Panel

## 7.1 Purpose

Display all system activities and MQTT messages.

## 7.2 Log Types

The panel must display:

- Connection events
- Disconnection events
- Subscribe events
- Unsubscribe events
- Published messages
- Received messages
- Errors
- Parser output

---

## 7.3 Log Format

Each log entry includes:

- Timestamp
- Event type
- Topic (if applicable)
- Raw message (optional)
- Parsed JSON

Example:

```
[10:21:33] CONNECTED to mqtt://localhost:1883

[10:21:35] SUBSCRIBED topic: sensor/temp

[10:21:36] RECEIVED topic: sensor/temp
{
  "device": "sensor01",
  "value": 23.5
}
```

---

## 7.4 JSON Display Requirements

Parsed JSON must be displayed with:

- Colorful key/value styling
- Expandable structure (optional future)

Example styling:

- Keys: blue
- String values: green
- Numbers: orange
- Errors: red

---

# 8. Parser Module

## 8.1 File

```
parser.js
```

## 8.2 Initial Behavior (Placeholder)

Initial version will use placeholder logic:

```
function parse(topic, payload) {
    try {
        return JSON.parse(payload);
    } catch {
        return {
            raw: payload
        };
    }
}
```

## 8.3 Future Behavior

Future versions may:

- Decode binary payload
- Support custom schemas
- Support device-specific parsing

---

# 9. Log Export

## 9.1 Supported Formats

- .txt
- .md

## 9.2 Export Behavior

User can click:

- Save Logs button

System will:

- Export full log history
- Preserve timestamps
- Preserve JSON formatting

Example filename:

```
mqtt-log-2026-02-21.txt
```

---

# 10. System Architecture

## 10.1 High-Level Architecture

```
Browser UI (Vite)
    |
    | MQTT client
    |
MQTT Broker
```

Optional:

```
Browser UI
    |
Node.js backend (optional proxy)
    |
MQTT Broker
```

---

## 10.2 Components

### Frontend

- Vite
- JavaScript
- MQTT client library
- UI components
- Log renderer

### Backend (optional)

- Node.js
- MQTT client
- WebSocket relay

---

# 11. State Management

System must track:

- Connection status
- Subscribed topics
- Log history
- Last published message

---

# 12. Error Handling

System must handle:

- Invalid broker URL
- Authentication failure
- Connection loss
- Subscribe failure
- Publish failure
- Parser failure

Errors must be shown in log panel.

---

# 13. Performance Requirements

System should handle:

- 100+ messages per second (target)
- Smooth UI updates
- No UI freezing

---

# 14. Security Considerations

Initial version:

- Credentials stored in memory only
- No persistent storage

Future:

- Secure storage
- TLS support

---

# 15. Acceptance Criteria

The system is complete when:

- User can connect to MQTT broker
- User can subscribe to multiple topics
- User can publish messages
- User can see received messages
- Messages are parsed into JSON
- Logs are displayed correctly
- Logs can be exported
- Errors are handled properly

---

# 16. Future Enhancements

Possible future features:

- Topic tree viewer
- Message filtering
- Search
- Save connection profiles
- Dark mode
- Binary message decoding
- Custom parser plugins

---

# 17. Development Stack

Frontend:

- Vite
- JavaScript
- MQTT.js

Backend (optional):

- Node.js

---

# 18. Milestones

Phase 1:

- Basic UI
- Connect / Disconnect

Phase 2:

- Subscribe / Unsubscribe
- Publish

Phase 3:

- Log panel
- Parser integration

Phase 4:

- Log export

Phase 5:

- Error handling improvements

---

# End of PRD

