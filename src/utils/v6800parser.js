/**
 * V6800Parser - Parser for V6800 JSON protocol messages
 *
 * Implements V6800 JSON parser specification (specs/v6800_spec.md).
 * Converts JSON data to SIF (Standard Intermediate Format).
 *
 * V6800 Protocol:
 * - Multi-module devices
 * - JSON format with standardized structure
 * - Supports 12 message types: HEARTBEAT, RFID_SNAPSHOT, RFID_EVENT, TEMP_HUM,
 *   QUERY_TEMP_HUM_RESP, DOOR_STATE, QUERY_DOOR_STATE_RESP, DEV_MOD_INFO,
 *   MOD_CHNG_EVENT, QUERY_COLOR_RESP, SET_COLOR_RESP, CLEAR_ALARM_RESP
 */

class V6800Parser {
  constructor() {
    this.config = null;

    // Message type mapping from raw msg_type to SIF messageType
    this.messageTypeMap = {
      heart_beat_req: "HEARTBEAT",
      u_state_resp: "RFID_SNAPSHOT",
      u_state_changed_notify_req: "RFID_EVENT",
      temper_humidity_exception_notify_req: "TEMP_HUM",
      temper_humidity_exception_nofity_req: "TEMP_HUM", // Device typo: "nofity" instead of "notify"
      temper_humidity_resp: "QUERY_TEMP_HUM_RESP",
      door_state_changed_notify_req: "DOOR_STATE",
      door_state_resp: "QUERY_DOOR_STATE_RESP",
      devies_init_req: "DEV_MOD_INFO",
      devices_changed_req: "MOD_CHNG_EVENT",
      u_color: "QUERY_COLOR_RESP",
      set_module_property_result_req: "SET_COLOR_RESP",
      clear_u_warning: "CLEAR_ALARM_RESP",
    };
  }

  /**
   * Initialize the parser
   * @param {Object} config - Module configuration
   * @returns {Promise<void>}
   */
  async initialize(config) {
    this.config = config;
    console.log("  V6800Parser initialized");
  }

  /**
   * Parse V6800 message to SIF (Standard Intermediate Format)
   * This is the main entry point for the parser router
   * @param {string} topic - MQTT topic
   * @param {string|Object} message - Raw JSON message (string or object)
   * @returns {Object|null} SIF object or null if parse fails
   */
  parseToSIF(topic, message) {
    return this.parse(topic, message);
  }

  /**
   * Parse V6800 JSON message
   * @param {string} topic - MQTT topic
   * @param {String|Object|Uint8Array|Buffer} message - Raw JSON message (string, object, or binary)
   * @returns {Object|null} SIF (Standard Intermediate Format) or null if parse fails
   */
  parse(topic, message) {
    try {
      // Convert Buffer/Uint8Array to string if needed
      let messageString = message;
      if (message instanceof Uint8Array || (typeof Buffer !== 'undefined' && Buffer.isBuffer(message))) {
        try {
          messageString = new TextDecoder().decode(message);
        } catch (decodeError) {
          console.error(
            "V6800Parser: Failed to decode binary message:",
            decodeError.message,
          );
          return null;
        }
      }

      // Parse JSON if message is a string
      let json;
      if (typeof messageString === "string") {
        // Check if the message looks like a topic name instead of JSON
        if (messageString.startsWith("V6800Upload")) {
          console.error(
            "V6800Parser: Received topic name instead of JSON payload:",
            messageString,
          );
          console.error(
            "This suggests an issue with message handling in MqttSubscriber",
          );
          return null;
        }

        try {
          json = JSON.parse(messageString);
        } catch (parseError) {
          console.error(
            "V6800Parser: Failed to parse JSON:",
            parseError.message,
          );
          console.error("V6800Parser: Raw message content:", messageString);
          return null;
        }
      } else if (typeof messageString === "object" && messageString !== null) {
        json = messageString;
      } else {
        console.error(
          "V6800Parser: Invalid input, expected string or object, got:",
          typeof messageString,
        );
        return null;
      }

      // Extract message type
      let rawType = json.msg_type;
      let messageType = this.messageTypeMap[rawType] || "UNKNOWN";

      // Additional defensive check - if msg_type is undefined, check if it might be in a different field
      if (!rawType) {
        // Check common alternative field names that might contain the message type
        const alternatives = ["message_type", "type", "messageType", "cmd"];
        for (const alt of alternatives) {
          if (json[alt] !== undefined) {
            rawType = json[alt];
            messageType = this.messageTypeMap[rawType] || "UNKNOWN";
            break;
          }
        }
      }

      // Extract common envelope fields
      // For QUERY_DOOR_STATE_RESP, deviceId must come from topic per spec
      // For other messages, try payload first, then topic as fallback
      let deviceId = "";
      
      if (messageType === "QUERY_DOOR_STATE_RESP" && topic) {
        // Per spec: deviceId is extracted from MQTT topic for QUERY_DOOR_STATE_RESP
        const topicParts = topic.split('/');
        if (topicParts.length >= 2) {
          deviceId = topicParts[1];
        }
      } else {
        // Try to get deviceId from payload first, then extract from topic as fallback
        deviceId = this.extractDeviceId(json);
        if (!deviceId && topic) {
          // Extract deviceId from topic format: V6800Upload/{deviceId}/...
          const topicParts = topic.split('/');
          if (topicParts.length >= 2 && topicParts[0] === 'V6800Upload') {
            deviceId = topicParts[1];
          }
        }
      }
      const messageId = this.extractMessageId(json);
      const ip = json.gateway_ip || null;
      const mac = json.gateway_mac || null;

      // Build SIF envelope
      const sif = {
        deviceType: "V6800",
        deviceId: deviceId,
        messageType: messageType,
        messageId: messageId,
        meta: {
          topic: topic,
          rawType: rawType,
        },
      };

      // Add optional fields if present
      if (ip) sif.ip = ip;
      if (mac) sif.mac = mac;

      // Parse payload based on message type
      const data = this.parsePayload(json, messageType);

      // Add data array to SIF
      if (data !== null && data !== undefined) {
        sif.data = data;
      }

      return sif;
    } catch (error) {
      console.error(`V6800Parser error:`, error.message);
      return null;
    }
  }

  /**
   * Extract device ID from JSON
   * @param {Object} json - Parsed JSON message
   * @returns {string} Device ID
   */
  extractDeviceId(json) {
    // Special case: heart_beat_req with module_type="mt_gw" uses module_sn
    // But only if module_sn exists, otherwise fall through to other fields
    if (json.msg_type === "heart_beat_req" && json.module_type === "mt_gw" && json.module_sn) {
      return String(json.module_sn);
    }
    // Check for both possible field names: gateway_sn and gateway_id
    // Also check device_id, dev_id, sn for other message types (e.g., DOOR_STATE)
    const deviceId = json.gateway_sn
      ? String(json.gateway_sn)
      : json.gateway_id
        ? String(json.gateway_id)
        : json.device_id
          ? String(json.device_id)
          : json.dev_id
            ? String(json.dev_id)
            : json.sn
              ? String(json.sn)
              : "";
    
    return deviceId;
  }

  /**
   * Extract message ID from JSON
   * @param {Object} json - Parsed JSON message
   * @returns {string} Message ID
   */
  extractMessageId(json) {
    if (json.uuid_number !== undefined && json.uuid_number !== null) {
      return String(json.uuid_number);
    }
    return "";
  }

  /**
   * Parse message payload based on message type
   * @param {Object} json - Parsed JSON message
   * @param {string} messageType - SIF message type
   * @returns {Array|Object|null} Parsed data
   */
  parsePayload(json, messageType) {
    switch (messageType) {
      case "HEARTBEAT":
        return this.parseHeartbeat(json);
      case "RFID_SNAPSHOT":
        return this.parseRfidSnapshot(json);
      case "RFID_EVENT":
        return this.parseRfidEvent(json);
      case "TEMP_HUM":
        return this.parseTempHum(json);
      case "QUERY_TEMP_HUM_RESP":
        return this.parseTempHum(json);
      case "DOOR_STATE":
        return this.parseDoorStateEvent(json);
      case "QUERY_DOOR_STATE_RESP":
        return this.parseDoorStateQuery(json);
      case "DEV_MOD_INFO":
        return this.parseDevModInfo(json);
      case "MOD_CHNG_EVENT":
        return this.parseModChngEvent(json);
      case "QUERY_COLOR_RESP":
        return this.parseQueryColorResp(json);
      case "SET_COLOR_RESP":
        return this.parseSetColorResp(json);
      case "CLEAR_ALARM_RESP":
        return this.parseClearAlarmResp(json);
      default:
        // Unknown message type - preserve raw payload
        return json;
    }
  }

  /**
   * Parse HEARTBEAT message (heart_beat_req)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed heartbeat data
   */
  parseHeartbeat(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((item) => {
        const moduleIndex = this.extractModuleIndex(item);
        const moduleId = this.extractModuleId(item);
        const uTotal = item.module_u_num !== undefined ? item.module_u_num : 0;

        data.push({
          moduleIndex: moduleIndex,
          moduleId: moduleId,
          uTotal: uTotal,
        });
      });
    }

    return data;
  }

  /**
   * Parse RFID_SNAPSHOT message (u_state_resp)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed RFID snapshot data
   */
  parseRfidSnapshot(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((moduleItem) => {
        const moduleIndex = this.extractModuleIndex(moduleItem);
        const moduleId = this.extractModuleId(moduleItem);

        const rfidData = [];

        // Check for both possible field names: data and u_data
        const dataArray = moduleItem.data || moduleItem.u_data;

        if (dataArray && Array.isArray(dataArray)) {
          dataArray.forEach((rfidItem) => {
            const tagId = rfidItem.tag_code;

            // Filter out RFID items with null/empty tag_code
            if (
              !tagId ||
              tagId === "" ||
              tagId === null ||
              tagId === undefined
            ) {
              return;
            }

            const uIndex =
              rfidItem.u_index !== undefined ? rfidItem.u_index : 0;
            const isAlarm = rfidItem.warning === 1;

            rfidData.push({
              sensorIndex: uIndex,
              tagId: String(tagId),
              isAlarm: isAlarm,
            });
          });
        }

        if (rfidData.length > 0) {
          data.push({
            moduleIndex: moduleIndex,
            moduleId: moduleId,
            data: rfidData,
          });
        }
      });
    }

    return data;
  }

  /**
   * Parse RFID_EVENT message (u_state_changed_notify_req)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed RFID event data
   */
  parseRfidEvent(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((moduleItem) => {
        const moduleIndex = this.extractModuleIndex(moduleItem);
        const moduleId = this.extractModuleId(moduleItem);

        const rfidData = [];

        // Check for both possible field names: data and u_data
        const dataArray = moduleItem.data || moduleItem.u_data;

        if (dataArray && Array.isArray(dataArray)) {
          dataArray.forEach((rfidItem) => {
            const tagId = rfidItem.tag_code;

            // Filter out RFID items with null/empty tag_code
            if (
              !tagId ||
              tagId === "" ||
              tagId === null ||
              tagId === undefined
            ) {
              return;
            }

            const uIndex =
              rfidItem.u_index !== undefined ? rfidItem.u_index : 0;
            const isAlarm = rfidItem.warning === 1;
            const action = this.parseRfidAction(
              rfidItem.new_state,
              rfidItem.old_state,
            );

            rfidData.push({
              sensorIndex: uIndex,
              tagId: String(tagId),
              isAlarm: isAlarm,
              action: action,
            });
          });
        }

        if (rfidData.length > 0) {
          data.push({
            moduleIndex: moduleIndex,
            moduleId: moduleId,
            data: rfidData,
          });
        }
      });
    }

    return data;
  }

  /**
   * Parse RFID action from new_state and old_state
   * @param {number} newState - New state value
   * @param {number} oldState - Old state value
   * @returns {string} Action: "ATTACHED" or "DETACHED"
   */
  parseRfidAction(newState, oldState) {
    // 1/0 -> ATTACHED, 0/1 -> DETACHED
    if (newState === 1 && oldState === 0) {
      return "ATTACHED";
    } else if (newState === 0 && oldState === 1) {
      return "DETACHED";
    }
    // Default fallback
    return newState === 1 ? "ATTACHED" : "DETACHED";
  }

  /**
   * Parse TEMP_HUM message (temper_humidity_exception_notify_req or temper_humidity_resp)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed temperature/humidity data
   */
  parseTempHum(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((moduleItem) => {
        const moduleIndex = this.extractModuleIndex(moduleItem);
        const moduleId = this.extractModuleId(moduleItem);

        const thData = [];

        // Check for both possible field names: 'data' and 'th_data'
        const dataArray = moduleItem.data || moduleItem.th_data;

        if (dataArray && Array.isArray(dataArray)) {
          dataArray.forEach((thItem) => {
            const thIndex =
              thItem.temper_position !== undefined ? thItem.temper_position : 0;
            let temp =
              thItem.temper_swot !== undefined
                ? thItem.temper_swot === 0
                  ? null
                  : thItem.temper_swot
                : null;
            let hum =
              thItem.hygrometer_swot !== undefined
                ? thItem.hygrometer_swot === 0
                  ? null
                  : thItem.hygrometer_swot
                : null;

            // Round to 1 decimal place to avoid floating point precision issues
            if (temp !== null) {
              temp = Math.round(temp * 10) / 10;
            }
            if (hum !== null) {
              hum = Math.round(hum * 10) / 10;
            }

            thData.push({
              sensorIndex: thIndex,
              temp: temp,
              hum: hum,
            });
          });
        }

        if (thData.length > 0) {
          data.push({
            moduleIndex: moduleIndex,
            moduleId: moduleId,
            data: thData,
          });
        }
      });
    }

    return data;
  }

  /**
   * Parse DOOR_STATE event message (door_state_changed_notify_req)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed door state data
   */
  parseDoorStateEvent(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((item) => {
        const moduleIndex = this.extractModuleIndex(item);
        const moduleId = this.extractModuleId(item);

        // Unified door state format: always use door1State and door2State
        // Single door: new_state -> door1State, door2State = null
        // Dual door: new_state1 -> door1State, new_state2 -> door2State
        let door1State = null;
        let door2State = null;

        if (item.new_state1 !== undefined || item.new_state2 !== undefined) {
          // Dual door
          if (item.new_state1 !== undefined) {
            door1State = item.new_state1;
          }
          if (item.new_state2 !== undefined) {
            door2State = item.new_state2;
          }
        } else if (item.new_state !== undefined) {
          // Single door
          door1State = item.new_state;
        }

        data.push({
          moduleIndex: moduleIndex,
          moduleId: moduleId,
          door1State: door1State,
          door2State: door2State,
        });
      });
    }

    return data;
  }

  /**
   * Parse QUERY_DOOR_STATE_RESP message (door_state_resp)
   * @param {Object} json - Parsed JSON message
   * @returns {Object} Parsed door state query response with unified format
   */
  parseDoorStateQuery(json) {
    const readings = [];

    // Handle two possible formats:
    // 1. Data array format (standard V6800 response)
    // 2. Top-level fields format (direct response)

    // Unified door state format: always use door1State and door2State
    // Single door: new_state -> door1State, door2State = null
    // Dual door: new_state1 -> door1State, new_state2 -> door2State

    if (json.data && Array.isArray(json.data) && json.data.length > 0) {
      // Standard format with data array - process all modules
      json.data.forEach((item) => {
        let door1State = null;
        let door2State = null;

        if (item.new_state1 !== undefined || item.new_state2 !== undefined) {
          // Dual door
          if (item.new_state1 !== undefined) {
            door1State = item.new_state1;
          }
          if (item.new_state2 !== undefined) {
            door2State = item.new_state2;
          }
        } else if (item.new_state !== undefined) {
          // Single door
          door1State = item.new_state;
        }

        readings.push({
          moduleIndex: this.extractModuleIndex(item),
          moduleId: this.extractModuleId(item),
          door1State: door1State,
          door2State: door2State,
        });
      });
    } else {
      // Direct response format with top-level fields
      let door1State = null;
      let door2State = null;

      if (json.new_state1 !== undefined || json.new_state2 !== undefined) {
        // Dual door
        if (json.new_state1 !== undefined) {
          door1State = json.new_state1;
        }
        if (json.new_state2 !== undefined) {
          door2State = json.new_state2;
        }
      } else if (json.new_state !== undefined) {
        // Single door
        door1State = json.new_state;
      }

      readings.push({
        moduleIndex: this.extractModuleIndex(json),
        moduleId: this.extractModuleId(json),
        door1State: door1State,
        door2State: door2State,
      });
    }

    // Return readings array directly (aligned with V5008)
    // The main parse() function will wrap this in { data: readings }
    return readings;
  }

  /**
   * Parse common module info from item (shared between DEV_MOD_INFO and MOD_CHNG_EVENT)
   * @param {Object} item - Module data item
   * @returns {Object} Parsed module info
   */
  parseModuleInfoItem(item) {
    return {
      moduleIndex: this.extractModuleIndex(item),
      moduleId: this.extractModuleId(item),
      uTotal: item.module_u_num !== undefined ? item.module_u_num : 0,
      fwVer: item.module_sw_version !== undefined ? String(item.module_sw_version) : "",
    };
  }

  /**
   * Parse DEV_MOD_INFO message (devies_init_req)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed device module info data
   */
  parseDevModInfo(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((item) => {
        data.push(this.parseModuleInfoItem(item));
      });
    }

    return data;
  }

  /**
   * Parse MOD_CHNG_EVENT message (devices_changed_req)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed module change event data
   */
  parseModChngEvent(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((item) => {
        data.push(this.parseModuleInfoItem(item));
      });
    }

    return data;
  }

  /**
   * Parse QUERY_COLOR_RESP message (u_color)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed query color response data
   */
  parseQueryColorResp(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((moduleItem) => {
        const moduleIndex = this.extractModuleIndex(moduleItem);
        const moduleId = this.extractModuleId(moduleItem);
        const uTotal =
          moduleItem.module_u_num !== undefined
            ? moduleItem.module_u_num
            : moduleItem.u_num !== undefined
              ? moduleItem.u_num
              : 0;

        const colorData = [];

        // Check for both possible field names: data and color_data
        const dataArray = moduleItem.data || moduleItem.color_data;

        if (dataArray && Array.isArray(dataArray)) {
          dataArray.forEach((colorItem) => {
            const uIndex =
              colorItem.u_index !== undefined ? colorItem.u_index : 0;
            const colorName =
              colorItem.color !== undefined ? String(colorItem.color) : "";
            const colorCode = colorItem.code !== undefined ? colorItem.code : 0;

            colorData.push({
              sensorIndex: uIndex,
              colorName: colorName,
              colorCode: colorCode,
            });
          });
        }

        data.push({
          moduleIndex: moduleIndex,
          moduleId: moduleId,
          uTotal: uTotal,
          data: colorData,
        });
      });
    }

    return data;
  }

  /**
   * Parse SET_COLOR_RESP message (set_module_property_result_req)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed set color response data
   */
  parseSetColorResp(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((item) => {
        const moduleIndex = this.extractModuleIndex(item);
        const moduleId = this.extractModuleId(item);

        // Handle both possible field names: 'result' and 'set_property_result'
        let rawResult =
          item.result !== undefined ? item.result : item.set_property_result;

        // Convert numeric result to string (1 -> 'Failure', 0 -> 'Success')
        // Per spec: set_property_result = 1 => "Failure", = 0 => "Success"
        let result = "";
        if (rawResult !== undefined && rawResult !== null) {
          if (rawResult === 1) {
            result = "Failure";
          } else if (rawResult === 0) {
            result = "Success";
          } else {
            result = String(rawResult);
          }
        }

        data.push({
          moduleIndex: moduleIndex,
          moduleId: moduleId,
          result: result,
        });
      });
    }

    return data;
  }

  /**
   * Parse CLEAR_ALARM_RESP message (clear_u_warning)
   * @param {Object} json - Parsed JSON message
   * @returns {Array} Parsed clear alarm response data
   */
  parseClearAlarmResp(json) {
    const data = [];

    if (json.data && Array.isArray(json.data)) {
      json.data.forEach((item) => {
        const moduleIndex = this.extractModuleIndex(item);
        const moduleId = this.extractModuleId(item);
        const uTotal = item.u_num !== undefined ? item.u_num : 0;

        // Handle ctr_flag field per spec
        // ctr_flag = true → "Success", ctr_flag = false → "Failure"
        let rawResult = item.ctr_flag;

        // Convert to boolean and then to string for consistency
        let result = false;
        if (rawResult !== undefined && rawResult !== null) {
          result = Boolean(rawResult);
        }

        // Convert boolean to string for database consistency
        const resultStr = result ? "Success" : "Failure";

        data.push({
          moduleIndex: moduleIndex,
          moduleId: moduleId,
          uTotal: uTotal,
          result: resultStr,
        });
      });
    }

    return data;
  }

  /**
   * Extract module index from item
   * Supports aliases: module_index, host_gateway_port_index
   * @param {Object} item - Module data item
   * @returns {number} Module index
   */
  extractModuleIndex(item) {
    if (item.module_index !== undefined) {
      return item.module_index;
    }
    if (item.host_gateway_port_index !== undefined) {
      return item.host_gateway_port_index;
    }
    if (item.index !== undefined) {
      return item.index;
    }
    return 0;
  }

  /**
   * Extract module ID from item
   * Supports aliases: module_sn, extend_module_sn
   * @param {Object} item - Module data item
   * @returns {string} Module ID
   */
  extractModuleId(item) {
    if (item.module_sn !== undefined) {
      return String(item.module_sn);
    }
    if (item.extend_module_sn !== undefined) {
      return String(item.extend_module_sn);
    }
    if (item.module_id !== undefined) {
      return String(item.module_id);
    }
    return "";
  }
}

// Export singleton instance
const v6800parser = new V6800Parser();
export { V6800Parser, v6800parser };
export default v6800parser;
