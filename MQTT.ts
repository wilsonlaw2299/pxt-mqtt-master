const EMMQTT_BOOL_TYPE_IS_TRUE = true
const EMMQTT_BOOL_TYPE_IS_FALSE = false

const EMMQTT_ERROR_TYPE_IS_SUCCE = 0
const EMMQTT_ERROR_TYPE_IS_ERR = 1
const EMMQTT_ERROR_TYPE_IS_WIFI_CONNECT_TIMEOUT = -1
const EMMQTT_ERROR_TYPE_IS_WIFI_CONNECT_FAILURE = -2
const EMMQTT_ERROR_TYPE_IS_MQTT_CONNECT_TIMEOUT = -4
const EMMQTT_ERROR_TYPE_IS_MQTT_CONNECT_FAILURE = -5

const EMMQTT_STR_TYPE_IS_NONE = ""

/**
 * mqtt implementation method.
 */
//% weight=10 color=#008B00 icon="\uf1eb" block="MQTT"
namespace MQTT {
    let rev: string

    let EMMQTT_SERIAL_INIT = EMMQTT_BOOL_TYPE_IS_FALSE
    let EMMQTT_SERIAL_TX = SerialPin.P2
    let EMMQTT_SERIAL_RX = SerialPin.P1

    let MQTT_SSID = EMMQTT_STR_TYPE_IS_NONE
    let MQTT_SSIDPWD = EMMQTT_STR_TYPE_IS_NONE

    let MQTT_CLIENT_ID = EMMQTT_STR_TYPE_IS_NONE
    let MQTT_CLIENT_NAME = EMMQTT_STR_TYPE_IS_NONE
    let MQTT_CLIENT_PASSWORD = EMMQTT_STR_TYPE_IS_NONE

    let MQTT_SERVER_IP = EMMQTT_STR_TYPE_IS_NONE
    let MQTT_SERVER_PORT = 1883

    let HTTP_RESPONSE_STR = EMMQTT_STR_TYPE_IS_NONE
    let HTTP_CONNECT_STATUS = EMMQTT_BOOL_TYPE_IS_FALSE

    let MQTT_TOPIC: any = EMMQTT_STR_TYPE_IS_NONE
    let MQTT_MESSGE: any = EMMQTT_STR_TYPE_IS_NONE
    let HTTP_RESULT = EMMQTT_STR_TYPE_IS_NONE

    let EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
    let EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE

    let EMMQTT_LAST_ACTION = EMMQTT_STR_TYPE_IS_NONE

    let EMMQTT_ALIYUN_PRODUCTKEY = EMMQTT_STR_TYPE_IS_NONE
    let EMMQTT_ALIYUN_DEVICENAME = EMMQTT_STR_TYPE_IS_NONE
    let EMMQTT_ALIYUN_DEVICESECRET = EMMQTT_STR_TYPE_IS_NONE

    let EMMQTT_WIFI_ICON = 1
    let EMMQTT_MQTT_ICON = 1

    const mqttSubscribeHandlers: { [topic: string]: (message: string) => void } = {}

    export class PacketaMqtt {
        public message: string
    }

    //% advanced=true shim=Emmqtt::emmqttClearRxBuffer
    function emmqttClearRxBuffer(): void {
        return
    }

    //% advanced=true shim=Emmqtt::emmqttClearTxBuffer
    function emmqttClearTxBuffer(): void {
        return
    }

    function emmqttWriteString(text: string): void {
        serial.writeString(text)
    }

    function Em_mqtt_icon_display(): void {
        switch (EMMQTT_MQTT_ICON) {
            case 1: {
                basic.clearScreen()
                led.plot(4, 0)
                EMMQTT_MQTT_ICON += 1
            }
            break

            case 2: {
                led.plot(2, 0)
                led.plot(2, 1)
                led.plot(3, 2)
                led.plot(4, 2)
                EMMQTT_MQTT_ICON += 1
            }
            break

            case 3: {
                led.plot(0, 0)
                led.plot(0, 1)
                led.plot(0, 2)
                led.plot(1, 3)
                led.plot(2, 4)
                led.plot(3, 4)
                led.plot(4, 4)
                EMMQTT_MQTT_ICON = 1
            }
            break
        }
    }

    function emmqtt_serial_init(): void {
        let item = null

        item = serial.readString()
        item = serial.readString()
        item = serial.readString()

        serial.redirect(
            EMMQTT_SERIAL_TX,
            EMMQTT_SERIAL_RX,
            BaudRate.BaudRate9600
        )

        serial.setTxBufferSize(128)
        serial.setRxBufferSize(128)

        item = serial.readString()

        EMMQTT_SERIAL_INIT = EMMQTT_BOOL_TYPE_IS_TRUE

        emmqttClearRxBuffer()
        emmqttClearTxBuffer()
    }

    /**
     * @param SSID to SSID ,eg: "yourSSID"
     * @param PASSWORD to PASSWORD ,eg: "yourPASSWORD"
     * @param receive to receive ,eg: SerialPin.P1
     * @param send to send ,eg: SerialPin.P2
     */
    //% weight=103
    //% receive.fieldEditor="gridpicker" receive.fieldOptions.columns=3
    //% send.fieldEditor="gridpicker" send.fieldOptions.columns=3
    //% blockId=em_mqtt_setup
    //% block="Wi-Fi connect | TX: %receive | RX: %send | SSID: %SSID | Password: %PASSWORD"
    //% subcategory="Wi-Fi"
    export function em_wifi_connect(receive: SerialPin, send: SerialPin, SSID: string, PASSWORD: string): void {
        EMMQTT_SERIAL_TX = send
        EMMQTT_SERIAL_RX = receive

        MQTT_SSID = SSID
        MQTT_SSIDPWD = PASSWORD

        emmqtt_serial_init()
        emqtt_connect_wifi()
    }

    /**
     * @param clientId to clientId ,eg: "yourClientId"
     * @param username to username ,eg: "yourClientName"
     * @param clientPwd to clientPwd ,eg: "yourClientPwd"
     * @param serverIp to serverIp ,eg: "yourServerIp"
     * @param serverPort to serverPort ,eg: 1883
     */
    //% weight=102
    //% receive.fieldEditor="gridpicker" receive.fieldOptions.columns=3
    //% send.fieldEditor="gridpicker" send.fieldOptions.columns=3
    //% blockId=em_mqtt_connect
    //% block="MQTT connect | Server: %serverIp | Port: %serverPort || Client ID: %clientId | Username: %username | Password: %clientPwd"
    //% subcategory="MQTT"
    export function em_mqtt_connect(serverIp: string, serverPort: number, clientId?: string, username?: string, clientPwd?: string): void {
        MQTT_CLIENT_ID = clientId
        MQTT_CLIENT_NAME = username
        MQTT_CLIENT_PASSWORD = clientPwd
        MQTT_SERVER_IP = serverIp
        MQTT_SERVER_PORT = serverPort

        emmqtt_connect_iot("mqtt")
    }

    /**
     * @param productKey ,eg: "productKey"
     * @param deviceName ,eg: "deviceName"
     * @param deviceSecret ,eg: "deviceSecret"
     * @param clientId to clientId ,eg: "yourClientId"
     * @param username to username ,eg: "yourClientName"
     * @param clientPwd to clientPwd ,eg: "yourClientPwd"
     * @param serverIp to serverIp ,eg: "yourServerIp"
     * @param serverPort to serverPort ,eg: 1883
     */
    //% weight=101
    //% receive.fieldEditor="gridpicker" receive.fieldOptions.columns=3
    //% send.fieldEditor="gridpicker" send.fieldOptions.columns=3
    //% blockId=em_mqtt_aliyun_connect
    //% block="MQTT Aliyun connect | Server: %serverIp | Port: %serverPort | Product Key: %productKey | Device Name: %deviceName | Device Secret: %deviceSecret || Client ID: %clientId | Username: %username | Password: %clientPwd"
    //% subcategory="MQTT Aliyun"
    export function em_mqtt_aliyun_connect(serverIp: string, serverPort: number, productKey: string, deviceName: string, deviceSecret: string, clientId?: string, username?: string, clientPwd?: string): void {
        MQTT_CLIENT_ID = clientId
        MQTT_CLIENT_NAME = username
        MQTT_CLIENT_PASSWORD = clientPwd
        MQTT_SERVER_IP = serverIp
        MQTT_SERVER_PORT = serverPort

        EMMQTT_ALIYUN_PRODUCTKEY = productKey
        EMMQTT_ALIYUN_DEVICENAME = deviceName
        EMMQTT_ALIYUN_DEVICESECRET = deviceSecret

        emmqtt_connect_iot("aliyun")
    }

    //% blockId=mqtt_publish_basic block="MQTT publish topic %topic data %data"
    //% weight=100
    //% subcategory="MQTT"
    export function em_mqtt_publish_basic(topic: string, data: any): void {
        if (!EMMQTT_SERIAL_INIT) {
            emmqtt_serial_init()
        }

        topic = topic.replace(",", "")

        serial.writeString(
            "AT+MQTTPUB=0,\"" +
            topic +
            "\",\"" +
            data +
            "\",1,0\r\n"
        )

        basic.pause(500)
    }

    /**
     * Set MQTT subscribe
     * @param topic Mqtt topic; eg: test
     * @param qos QOS; eg: 0
     */
    //% blockId=mqtt_subscribe block="MQTT subscribe topic %topic | QOS %qos"
    //% weight=101
    //% subcategory="MQTT"
    export function em_mqtt_subscribe(topic: string, qos: number): void {
        if (!EMMQTT_SERIAL_INIT) {
            emmqtt_serial_init()
        }

        topic = topic.replace(",", "")

        serial.writeString(
            "AT+MQTTSUB=0,\"" +
            topic +
            "\"," +
            qos +
            "\r\n"
        )

        basic.pause(1000)
    }

    /**
     * @param topic Mqtt topic; eg: test
     */
    //% blockId=em_mqtt_get_topic_message block="MQTT on topic %topic received"
    //% weight=100
    //% subcategory="MQTT"
    export function em_mqtt_get_topic_message(topic: string, handler: (message: string) => void) {
        if (!EMMQTT_SERIAL_INIT) {
            emmqtt_serial_init()
        }

        mqttSubscribeHandlers[topic] = handler
    }

    function emqtt_connect_wifi(): void {
        EMMQTT_LAST_ACTION = "wifi"

        EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
        EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE

        atReset()

        serial.writeString("AT+CWMODE=1\r\n")
        basic.pause(500)

        serial.writeString(
            "AT+CWJAP=\"" +
            MQTT_SSID +
            "\",\"" +
            MQTT_SSIDPWD +
            "\"\r\n"
        )

        basic.pause(9000)
    }

    function atReset(): void {
        for (let i = 0; i < 3; i++) {
            serial.writeString("AT\r\n")
            basic.pause(500)
        }

        serial.writeString("AT+CWQAP\r\n")
        basic.pause(200)

        serial.writeString("AT+RST\r\n")
        basic.pause(2500)

        serial.writeString("ATE0\r\n")
        basic.pause(200)

        serial.writeString("AT+CWAUTOCONN=0\r\n")
        basic.pause(200)

        serial.writeString("AT+CWMODE=1\r\n")
        basic.pause(200)

        serial.writeString("AT+CIPMUX=1\r\n")
        basic.pause(200)

        serial.writeString("AT+CIPDINFO=1\r\n")
        basic.pause(200)

        serial.writeString("AT+CWDHCP=1,1\r\n")
        basic.pause(500)
    }

    function emmqtt_connect_mqtt(): void {
        if (!EMMQTT_SERIAL_INIT) {
            emmqtt_serial_init()
        }

        EMMQTT_LAST_ACTION = "mqtt"

        EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
        EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE

        if (MQTT_CLIENT_ID == undefined) {
            MQTT_CLIENT_ID = ""
        }

        if (MQTT_CLIENT_NAME == undefined) {
            MQTT_CLIENT_NAME = ""
        }

        if (MQTT_CLIENT_PASSWORD == undefined) {
            MQTT_CLIENT_PASSWORD = ""
        }

        serial.writeString(
            "AT+MQTTUSERCFG=0,1,\"" +
            MQTT_CLIENT_ID +
            "\",\"" +
            MQTT_CLIENT_NAME +
            "\",\"" +
            MQTT_CLIENT_PASSWORD +
            "\",0,0,\"\"\r\n"
        )

        basic.pause(1500)

        serial.writeString(
            "AT+MQTTCONN=0,\"" +
            MQTT_SERVER_IP +
            "\"," +
            MQTT_SERVER_PORT +
            ",0\r\n"
        )

        basic.pause(4000)
    }

    function emmqtt_connect_aliyun_mqtt(): void {
        if (!EMMQTT_SERIAL_INIT) {
            emmqtt_serial_init()
        }

        EMMQTT_LAST_ACTION = "mqtt"

        EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
        EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE

        if (MQTT_CLIENT_ID == undefined) {
            MQTT_CLIENT_ID = ""
        }

        if (MQTT_CLIENT_NAME == undefined) {
            MQTT_CLIENT_NAME = ""
        }

        if (MQTT_CLIENT_PASSWORD == undefined) {
            MQTT_CLIENT_PASSWORD = ""
        }

        serial.writeString(
            "AT+MQTTUSERCFG=0,1,\"" +
            MQTT_CLIENT_ID +
            "\",\"" +
            MQTT_CLIENT_NAME +
            "\",\"" +
            MQTT_CLIENT_PASSWORD +
            "\",0,0,\"\"\r\n"
        )

        basic.pause(1500)

        serial.writeString(
            "AT+ALIYUN_MQTTCONN=\"" +
            MQTT_SERVER_IP +
            "\"," +
            MQTT_SERVER_PORT +
            ",\"" +
            EMMQTT_ALIYUN_PRODUCTKEY +
            "\",\"" +
            EMMQTT_ALIYUN_DEVICENAME +
            "\",\"" +
            EMMQTT_ALIYUN_DEVICESECRET +
            "\"\r\n"
        )

        basic.pause(4000)
    }

    function emmqtt_connect_http(): void {
        if (!EMMQTT_SERIAL_INIT) {
            emmqtt_serial_init()
        }

        EMMQTT_LAST_ACTION = "http"

        serial.writeString(
            "AT+CIPSTART=\"TCP\",\"" +
            MQTT_SERVER_IP +
            "\"," +
            MQTT_SERVER_PORT +
            "\r\n"
        )

        basic.pause(1000)
    }

    function emmqtt_connect_iot(type: string): number {
        EMMQTT_MQTT_ICON = 1

        let iconnum = 0
        let _timeout = 0

        basic.clearScreen()

        EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
        EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE

        if (type == "http") {
            emmqtt_connect_http()
        } else if (type == "mqtt") {
            emmqtt_connect_mqtt()
        } else if (type == "aliyun") {
            emmqtt_connect_aliyun_mqtt()
        }

        while (_timeout < 10000) {
            if (_timeout % 200 == 0) {
                Em_mqtt_icon_display()
                iconnum += 1
            }

            if (type == "mqtt" || type == "aliyun") {
                if (EMMQTT_ANSWER_CMD == "MqttConnected") {
                    EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
                    basic.clearScreen()
                    basic.showIcon(IconNames.Yes)
                    return EMMQTT_ERROR_TYPE_IS_SUCCE
                }

                if (EMMQTT_ANSWER_CMD == "MqttConnectFailure") {
                    EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
                    basic.clearScreen()
                    basic.showIcon(IconNames.No)
                    return EMMQTT_ERROR_TYPE_IS_MQTT_CONNECT_FAILURE
                }
            }

            if (type == "http") {
                if (HTTP_CONNECT_STATUS) {
                    basic.clearScreen()
                    basic.showIcon(IconNames.Yes)
                    return EMMQTT_ERROR_TYPE_IS_SUCCE
                }
            }

            basic.pause(1)
            _timeout += 1
        }

        EMMQTT_ANSWER_CMD = EMMQTT_STR_TYPE_IS_NONE
        basic.clearScreen()
        basic.showIcon(IconNames.No)

        if (type == "mqtt" || type == "aliyun") {
            return EMMQTT_ERROR_TYPE_IS_MQTT_CONNECT_TIMEOUT
        }

        return EMMQTT_ERROR_TYPE_IS_ERR
    }

    let Emqtt_message_str = ""
    let count = 0

    serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
        Emqtt_message_str += serial.readString()

        let item: string = Emqtt_message_str + ""

        if (item.indexOf("WIFI CONNECTED", 0) != -1) {
            EMMQTT_ANSWER_CMD = "MqttWifiConneted"
            EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE
            Emqtt_message_str = ""
            return
        }

        if (item.indexOf("WIFI GOT IP", 0) != -1) {
            EMMQTT_ANSWER_CMD = "MqttWifiConneted"
            EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE
            Emqtt_message_str = ""
            return
        }

        if (item.indexOf("WIFI DISCONNECT", 0) != -1) {
            EMMQTT_ANSWER_CMD = "MqttWifiConnectFailure"
            EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE
            Emqtt_message_str = ""
            return
        }

        if (
            item.indexOf("+MQTTCONNECTED", 0) != -1 ||
            item.indexOf("MQTTCONNECTED", 0) != -1
        ) {
            EMMQTT_ANSWER_CMD = "MqttConnected"
            EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE
            Emqtt_message_str = ""
            return
        }

        if (
            item.indexOf("+MQTTDISCONNECTED", 0) != -1 ||
            item.indexOf("MQTTDISCONNECTED", 0) != -1
        ) {
            EMMQTT_ANSWER_CMD = "MqttConnectFailure"
            EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE
            Emqtt_message_str = ""
            return
        }

        if (
            item.indexOf("ERROR", 0) != -1 ||
            item.indexOf("FAIL", 0) != -1
        ) {
            if (EMMQTT_LAST_ACTION == "mqtt") {
                EMMQTT_ANSWER_CMD = "MqttConnectFailure"
                EMMQTT_ANSWER_CONTENT = item
                Emqtt_message_str = ""
                return
            }
        }

        if (item.includes("MQTTSUBRECV")) {
            item = item.replace("+MQTTSUBRECV:", "")
            item = item.replace("MQTTSUBRECV:", "")

            let splitStr = item.split(",")

            let topicStr = splitStr[0]
            let message = ""

            if (splitStr.length > 1) {
                message = splitStr[1]
            }

            let resStr = message

            if (resStr.length > 2) {
                resStr = resStr.slice(0, resStr.length - 2)
            }

            if (resStr.includes("+")) {
                let messageSplit = resStr.split("+")
                let messageStr = messageSplit[0]

                if (messageStr.includes("AT")) {
                    resStr = messageStr.slice(0, messageStr.length - 4)
                } else {
                    resStr = messageStr.slice(0, messageStr.length - 2)
                }
            }

            MQTT_MESSGE = resStr
            MQTT_TOPIC = topicStr

            if (mqttSubscribeHandlers[MQTT_TOPIC]) {
                mqttSubscribeHandlers[MQTT_TOPIC](MQTT_MESSGE)
            }

            EMMQTT_ANSWER_CMD = "SubOk"
            EMMQTT_ANSWER_CONTENT = EMMQTT_STR_TYPE_IS_NONE
            Emqtt_message_str = ""
            return
        }

        if (item.indexOf("STATUS:3", 0) != -1) {
            Emqtt_message_str = ""
            HTTP_CONNECT_STATUS = EMMQTT_BOOL_TYPE_IS_TRUE
            return
        }

        if (item.indexOf("STATUS:4", 0) != -1) {
            Emqtt_message_str = ""
            HTTP_CONNECT_STATUS = EMMQTT_BOOL_TYPE_IS_FALSE
            return
        }

        if (item.indexOf("HTTP/1.1 200 OK") != -1) {
            Emqtt_message_str = ""
            count = 1
            return
        }

        if (item == "0") {
            count = 0
            Emqtt_message_str = ""
            return
        }

        Emqtt_message_str = ""

        if (count > 0) {
            HTTP_RESPONSE_STR += item + "emok"
        }
    })

    /**
     * @param serverIp to serverIp ,eg: "yourServerIp"
     * @param serverPort to serverPort ,eg: 80
     */
    //% weight=99
    //% receive.fieldEditor="gridpicker" receive.fieldOptions.columns=3
    //% send.fieldEditor="gridpicker" send.fieldOptions.columns=3
    //% blockId=em_http_connect
    //% block="HTTP connect server %serverIp port %serverPort"
    //% subcategory="HTTP"
    export function em_http_connect(serverIp: string, serverPort: number): void {
        MQTT_SERVER_IP = serverIp
        MQTT_SERVER_PORT = serverPort

        emmqtt_connect_iot("http")

        serial.writeString("AT+CIPSTATUS\r\n")
        basic.pause(50)

        while (!HTTP_CONNECT_STATUS) {
            emqtt_connect_wifi()
            emmqtt_connect_http()

            serial.writeString("AT+CIPSTATUS\r\n")
            basic.pause(50)
        }
    }

    //% blockId=em_http_get block="HTTP GET request %topic"
    //% weight=98
    //% subcategory="HTTP"
    export function em_http_get(topic: string): string {
        if (!EMMQTT_SERIAL_INIT) {
            emmqtt_serial_init()
        }

        serial.writeString("AT+CIPSTATUS\r\n")
        basic.pause(50)

        while (!HTTP_CONNECT_STATUS) {
            emqtt_connect_wifi()
            emmqtt_connect_http()

            serial.writeString("AT+CIPSTATUS\r\n")
            basic.pause(50)
        }

        serial.writeString("AT+CIPMODE=1\r\n")
        basic.pause(50)

        serial.writeString("AT+CIPSEND\r\n")
        basic.pause(50)

        getMethod(topic)

        serial.writeString("+++")
        basic.pause(1200)

        serial.writeString("AT+CIPMODE=0\r\n")
        basic.pause(50)

        serial.writeString(
            "AT+CIPSTART=\"TCP\",\"" +
            MQTT_SERVER_IP +
            "\"," +
            MQTT_SERVER_PORT +
            "\r\n"
        )

        basic.pause(50)

        return HTTP_RESULT
    }

    function getMethod(topic: string): void {
        emmqttClearRxBuffer()

        let startStr = topic.substr(0, 1)

        if (startStr != "/") {
            topic = "/" + topic
        }

        let requestStr = "GET " + topic + " HTTP/1.1\r\n"

        if (!hasLetter(MQTT_SERVER_IP)) {
            requestStr += "Host: " + MQTT_SERVER_IP + ":" + MQTT_SERVER_PORT + "\r\n"
        } else {
            requestStr += "Host: " + MQTT_SERVER_IP + "\r\n"
        }

        requestStr += "Content-Type: text/plain;charset=UTF-8\r\n"
        requestStr += "User-Agent: Mozilla/5.0\r\n"
        requestStr += "Connection: keep-alive\r\n\r\n"

        serial.writeString(requestStr)

        basic.pause(1000)

        let arr = HTTP_RESPONSE_STR.split("emok")

        if (arr.length > 4) {
            let result = arr[arr.length - 4]
            HTTP_RESULT = result.substr(0, result.length - 2)
        }

        HTTP_RESPONSE_STR = EMMQTT_STR_TYPE_IS_NONE
    }

    function hasLetter(str: string) {
        for (let i = 0; i < str.length; i++) {
            let asc = str.charCodeAt(i)

            if (
                (asc >= 65 && asc <= 90) ||
                (asc >= 97 && asc <= 122)
            ) {
                return true
            }
        }

        return false
    }
}