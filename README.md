# MQTT Dashboard Pro

A lightweight, web-based MQTT client for debugging, monitoring, and interacting with MQTT brokers in real-time.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-ISC-green)
![Vite](https://img.shields.io/badge/Vite-5.0.0-646cff)

## 📋 Overview

MQTT Dashboard Pro is a single-page web application designed for developers, QA engineers, and IoT professionals who need to test, debug, and monitor MQTT communication. The dashboard provides a clean, intuitive interface for connecting to MQTT brokers, subscribing to topics, publishing messages, and viewing real-time message logs with automatic JSON parsing and syntax highlighting.

## ✨ Features

### Core Functionality
- **Broker Connection**: Connect to any MQTT broker with optional authentication
- **Topic Subscription**: Subscribe to multiple topics simultaneously (semicolon-separated)
- **Message Publishing**: Publish messages in JSON or HEX format
- **Real-time Logging**: View all MQTT activities in a structured log panel
- **Automatic Parsing**: Automatically parse incoming messages as JSON with syntax highlighting
- **Log Export**: Export logs to TXT or Markdown format for documentation

### Advanced Features
- **Binary Message Support**: Publish and view binary messages in HEX format
- **Color-coded Logs**: Different log types (connection, subscription, publish, received, error) with distinct styling
- **JSON Syntax Highlighting**: Beautiful, readable JSON display with color-coded keys and values
- **Connection Status Tracking**: Real-time connection state visualization
- **Subscription Management**: View and manage active subscriptions
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Auto-scroll**: Automatically scroll to latest log entries

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/dalelaibeyond/mqtt-dashboard-pro.git
cd mqtt-dashboard-pro
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:3100
```

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## 📖 Usage

### Connecting to a Broker

1. Enter your MQTT broker URL (e.g., `mqtt://localhost:1883` or `wss://broker.example.com:8083`)
2. Optionally provide username and password for authentication
3. Click **Connect**

### Subscribing to Topics

1. Enter one or more topics separated by semicolons
   - Example: `sensor/temp;sensor/humidity;device/+/status`
2. Click **Subscribe** to subscribe to all listed topics
3. Click **Unsubscribe** to unsubscribe from the listed topics

### Publishing Messages

**JSON Format:**
1. Select the **JSON** checkbox
2. Enter the topic
3. Enter the JSON payload (e.g., `{"device": "sensor01", "value": 23.5}`)
4. Click **Publish**

**HEX Format:**
1. Select the **HEX** checkbox
2. Enter the topic
3. Enter the HEX payload (e.g., `0A FF 1B 2C` or `0AFF1B2C`)
4. Click **Publish**

### Viewing Logs

All activities are displayed in the right panel:
- Connection/disconnection events
- Subscription/unsubscription events
- Published messages
- Received messages with parsed JSON
- Errors and warnings

### Exporting Logs

1. Select export format (TXT or MD)
2. Click **Save Logs**
3. Logs will be downloaded with timestamp in filename

## 🏗️ Project Structure

```
mqtt-dashboard-pro/
├── src/
│   ├── components/           # UI Components
│   │   ├── ConnectionSection.js      # Broker connection form
│   │   ├── SubscriptionSection.js    # Topic subscription form
│   │   ├── PublishSection.js         # Message publish form
│   │   ├── LogPanel.js               # Log display panel
│   │   ├── LogEntry.js               # Individual log entry
│   │   ├── ExportControls.js         # Log export controls
│   │   └── ControlPanel.js           # Left panel container
│   │
│   ├── stores/               # State Management
│   │   ├── connectionStore.js        # Connection state
│   │   ├── subscriptionStore.js      # Subscription state
│   │   ├── publishStore.js           # Publish form state
│   │   └── logStore.js               # Log history state
│   │
│   ├── services/             # Business Logic
│   │   ├── mqttService.js            # MQTT client wrapper
│   │   ├── logService.js             # Log entry creation
│   │   ├── exportService.js          # Log export functionality
│   │   └── validationService.js      # Input validation
│   │
│   ├── utils/                # Utility Functions
│   │   ├── parser.js                 # Message payload parser
│   │   ├── hexUtils.js               # HEX conversion utilities
│   │   ├── jsonUtils.js              # JSON validation
│   │   ├── timestamp.js              # Timestamp formatting
│   │   └── constants.js              # Application constants
│   │
│   ├── styles/               # CSS Styles
│   │   ├── main.css                  # Global styles
│   │   ├── layout.css                # Layout styles
│   │   ├── components.css            # Component styles
│   │   └── themes.css                # Color themes
│   │
│   ├── App.js                # Root component
│   └── main.js               # Application entry point
│
├── specs/                   # Documentation
│   ├── mqtt_dashboard_prd.md         # Product Requirements
│   ├── architecture.md              # Architecture Document
│   └── tasks.md                     # Implementation Tasks
│
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── index.html              # Entry HTML
└── README.md               # This file
```

## 🛠️ Technology Stack

- **Build Tool**: Vite 5.0.0
- **Language**: JavaScript (ES6+)
- **MQTT Library**: MQTT.js 5.15.0
- **Styling**: CSS3
- **Runtime**: Modern web browsers (Chrome, Firefox, Edge, Safari)

## 🔧 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development Server

The development server runs on port 3100 by default and automatically opens in your browser.

### Code Style

The project follows a component-based architecture with:
- Single Responsibility Principle
- Separation of Concerns
- Event-Driven Design
- State-Based UI Updates

## 📚 Documentation

- [Product Requirements Document](specs/mqtt_dashboard_prd.md)
- [Architecture Document](specs/architecture.md)
- [Implementation Tasks](specs/tasks.md)

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🐛 Known Issues

- WebSocket-only MQTT brokers are supported (TCP connections require a backend proxy)
- Large message payloads may impact performance
- Maximum of 1000 log entries stored in memory

## 🔮 Future Enhancements

Planned features for future releases:
- Topic tree viewer
- Message filtering and search
- Save connection profiles
- Dark mode
- Binary message visualization
- Custom parser plugins
- Message replay functionality
- Historical message storage
- Backend proxy for TCP connections

## 📄 License

This project is licensed under the ISC License.

## 👥 Target Users

- IoT developers
- Backend engineers
- QA engineers
- System integrators
- MQTT protocol testers

## 💡 Use Cases

- Test MQTT broker connectivity
- Monitor real-time MQTT traffic
- Debug MQTT message payloads
- Publish test messages
- Verify parser output
- Document MQTT communication
- Troubleshoot IoT device communication

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

## 📞 Support

For issues, questions, or contributions, please visit:
- GitHub Issues: https://github.com/dalelaibeyond/mqtt-dashboard-pro/issues
- GitHub Repository: https://github.com/dalelaibeyond/mqtt-dashboard-pro

---

**Built with ❤️ for the IoT community**
