import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions, PanResponder, TouchableOpacity } from 'react-native';
import dgram from 'react-native-udp';
import { Buffer } from 'buffer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');

const SensorControl = () => {
    const insets = useSafeAreaInsets();
    const [deviceStatus, setDeviceStatus] = useState('stopped'); // 'running' or 'stopped'
    const [slider1Value, setSlider1Value] = useState(30); // First slider value 0-100
    const [slider2Value, setSlider2Value] = useState(70); // Second slider value 0-100
    const [sensorValue, setSensorValue] = useState(0); // Simulated sensor reading
    const lastSentTime = useRef(0);
    const slider1Ref = useRef(null);
    const slider2Ref = useRef(null);
    const [slider1Width, setSlider1Width] = useState(0);
    const [slider2Width, setSlider2Width] = useState(0);
    const sensorInterval = useRef(null);

    // UDP Command sending function
    const sendCommand = (command, value1, value2) => {
        const now = Date.now();
        if (now - lastSentTime.current < 50) return; // Throttle commands
        lastSentTime.current = now;

        const client = dgram.createSocket('udp4');
        client.on('error', (err) => {
            console.error('UDP Socket Error:', err);
            client.close();
        });

        client.bind(0, () => {
            const commandString = `${command},${value1},${value2}`;
            const message = Buffer.from(commandString, 'utf8');
            client.send(message, 0, message.length, 5000, '192.168.0.117', (error) => {
                if (error) {
                    console.error('UDP Send Error:', error);
                } else {
                    console.log(`Sent: ${commandString}`);
                }
                client.close();
            });
        });
    };

    // Simulate sensor readings
    const startSensorSimulation = () => {
        sensorInterval.current = setInterval(() => {
            // Simulate sensor value based on slider values and some randomness
            const baseValue = (slider1Value + slider2Value) / 2;
            const randomVariation = (Math.random() - 0.5) * 20;
            const newValue = Math.max(0, Math.min(100, baseValue + randomVariation));
            setSensorValue(Math.round(newValue * 10) / 10); // Round to 1 decimal
        }, 100);
    };

    const stopSensorSimulation = () => {
        if (sensorInterval.current) {
            clearInterval(sensorInterval.current);
            sensorInterval.current = null;
        }
        setSensorValue(0);
    };

    const handleStart = () => {
        setDeviceStatus('running');
        sendCommand('START_SENSOR', slider1Value, slider2Value);
        startSensorSimulation();
    };

    const handleStop = () => {
        setDeviceStatus('stopped');
        sendCommand('STOP_SENSOR', slider1Value, slider2Value);
        stopSensorSimulation();
    };

    const sendSliderUpdate = (slider1, slider2) => {
        const now = Date.now();
        if (now - lastSentTime.current < 50) return;
        lastSentTime.current = now;

        const client = dgram.createSocket('udp4');
        client.on('error', (err) => {
            console.error('UDP Socket Error:', err);
            client.close();
        });

        client.bind(0, () => {
            if (deviceStatus === 'running') {
                const commandString = `SENSOR_UPDATE,${slider1},${slider2}`;
                const message = Buffer.from(commandString, 'utf8');
                client.send(message, 0, message.length, 5000, '192.168.0.117', (error) => {
                    if (error) {
                        console.error('UDP Send Error:', error);
                    } else {
                        console.log(`Sent: ${commandString}`);
                    }
                    client.close();
                });
            }
        });
    };

    // Slider 1 functions
    const updateSlider1Value = (xPosition) => {
        const relativeX = Math.max(0, Math.min(xPosition, slider1Width));
        const newValue = Math.round((relativeX / slider1Width) * 100);
        setSlider1Value(newValue);
        sendSliderUpdate(newValue, slider2Value);
    };

    const panResponder1 = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
            if (slider1Ref.current) {
                slider1Ref.current.measure((fx, fy, width, height, px, py) => {
                    const touchX = evt.nativeEvent.locationX;
                    updateSlider1Value(touchX);
                });
            }
        },
        onPanResponderMove: (evt, gestureState) => {
            if (slider1Ref.current) {
                slider1Ref.current.measure((fx, fy, width, height, px, py) => {
                    const touchX = gestureState.moveX - px;
                    updateSlider1Value(touchX);
                });
            }
        },
    });

    // Slider 2 functions
    const updateSlider2Value = (xPosition) => {
        const relativeX = Math.max(0, Math.min(xPosition, slider2Width));
        const newValue = Math.round((relativeX / slider2Width) * 100);
        setSlider2Value(newValue);
        sendSliderUpdate(slider1Value, newValue);
    };

    const panResponder2 = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
            if (slider2Ref.current) {
                slider2Ref.current.measure((fx, fy, width, height, px, py) => {
                    const touchX = evt.nativeEvent.locationX;
                    updateSlider2Value(touchX);
                });
            }
        },
        onPanResponderMove: (evt, gestureState) => {
            if (slider2Ref.current) {
                slider2Ref.current.measure((fx, fy, width, height, px, py) => {
                    const touchX = gestureState.moveX - px;
                    updateSlider2Value(touchX);
                });
            }
        },
    });

    return (
        <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.contentWrapper}>
                <View style={styles.content}>
                    {/* Sliders Card - Left Panel */}
                    <View style={styles.slidersCard}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="options" size={20} color="#FFA500" />
                            <Text style={styles.sectionTitle}>PARAMETER CONTROLS</Text>
                        </View>
                        <View style={styles.divider} />

                        {/* First Slider */}
                        <View style={styles.sliderContainer}>
                            <View style={styles.sliderHeader}>
                                <Text style={styles.controlLabel}>Parameter 1</Text>
                                <View style={styles.valueBox}>
                                    <Text style={styles.sliderValue}>{slider1Value}%</Text>
                                </View>
                            </View>

                            <View
                                style={styles.customSliderContainer}
                                ref={slider1Ref}
                                onLayout={(event) => {
                                    setSlider1Width(event.nativeEvent.layout.width);
                                }}
                                {...panResponder1.panHandlers}
                            >
                                <View style={styles.sliderTrack}>
                                    <View style={[styles.sliderFill, { width: `${slider1Value}%` }]} />
                                    <View style={[styles.sliderThumb, { left: `${slider1Value}%` }]} />
                                </View>
                            </View>
                        </View>

                        {/* Second Slider */}
                        <View style={[styles.sliderContainer, { marginTop: 20 }]}>
                            <View style={styles.sliderHeader}>
                                <Text style={styles.controlLabel}>Parameter 2</Text>
                                <View style={styles.valueBox}>
                                    <Text style={styles.sliderValue}>{slider2Value}%</Text>
                                </View>
                            </View>

                            <View
                                style={styles.customSliderContainer}
                                ref={slider2Ref}
                                onLayout={(event) => {
                                    setSlider2Width(event.nativeEvent.layout.width);
                                }}
                                {...panResponder2.panHandlers}
                            >
                                <View style={styles.sliderTrack}>
                                    <View style={[styles.sliderFill, { width: `${slider2Value}%` }]} />
                                    <View style={[styles.sliderThumb, { left: `${slider2Value}%` }]} />
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Sensor Display - Middle Panel */}
                    <View style={styles.sensorCard}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="pulse" size={20} color="#FFA500" />
                            <Text style={styles.sectionTitle}>SENSOR READINGS</Text>
                        </View>
                        <View style={styles.divider} />

                        <View style={styles.sensorDisplay}>
                            {deviceStatus === 'running' ? (
                                <View style={styles.sensorActive}>
                                    <View style={styles.mainValueContainer}>
                                        <Text style={styles.sensorValueLabel}>Current Reading</Text>
                                        <Text style={styles.sensorValue}>{sensorValue}</Text>
                                        <Text style={styles.sensorUnit}>Units</Text>
                                    </View>
                                    
                                    <View style={styles.parametersGrid}>
                                        <View style={styles.parameterItem}>
                                            <Text style={styles.parameterLabel}>Param 1</Text>
                                            <Text style={styles.parameterValue}>{slider1Value}%</Text>
                                        </View>
                                        <View style={styles.parameterItem}>
                                            <Text style={styles.parameterLabel}>Param 2</Text>
                                            <Text style={styles.parameterValue}>{slider2Value}%</Text>
                                        </View>
                                    </View>
                                    
                                    <View style={styles.statusContainer}>
                                        <View style={styles.statusIndicator} />
                                        <Text style={styles.statusText}>Sensor Active</Text>
                                    </View>
                                </View>
                            ) : (
                                <View style={styles.sensorInactive}>
                                    <Ionicons name="analytics-outline" size={48} color="#8B5CF6" />
                                    <Text style={styles.inactiveText}>Sensor Monitor</Text>
                                    <Text style={styles.inactiveSubtext}>Press start to begin monitoring</Text>
                                    <View style={styles.readyIndicator}>
                                        <Text style={styles.readyText}>Ready</Text>
                                    </View>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Control Buttons - Right Panel */}
                    <View style={styles.controlCard}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="power" size={20} color="#FFA500" />
                            <Text style={styles.sectionTitle}>SYSTEM CONTROL</Text>
                        </View>
                        <View style={styles.divider} />

                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={[
                                    styles.controlButton,
                                    styles.startButton,
                                    deviceStatus === 'running' && styles.controlButtonActive
                                ]}
                                onPress={handleStart}
                                disabled={deviceStatus === 'running'}
                            >
                                <Ionicons 
                                    name="play" 
                                    size={24} 
                                    color={deviceStatus === 'running' ? '#FFA500' : '#FFFFFF'} 
                                />
                                <Text style={[
                                    styles.controlButtonText,
                                    styles.startButtonText,
                                    deviceStatus === 'running' && styles.controlButtonTextActive
                                ]}>
                                    START
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.controlButton,
                                    styles.stopButton,
                                    deviceStatus === 'stopped' && styles.stopButtonActive
                                ]}
                                onPress={handleStop}
                                disabled={deviceStatus === 'stopped'}
                            >
                                <Ionicons 
                                    name="stop" 
                                    size={24} 
                                    color={deviceStatus === 'stopped' ? '#FF4444' : '#FFFFFF'} 
                                />
                                <Text style={[
                                    styles.controlButtonText,
                                    styles.stopButtonText,
                                    deviceStatus === 'stopped' && styles.stopButtonTextActive
                                ]}>
                                    STOP
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.systemStatus}>
                            <Text style={styles.systemStatusLabel}>System Status</Text>
                            <View style={[
                                styles.systemStatusIndicator,
                                deviceStatus === 'running' ? styles.systemRunning : styles.systemStopped
                            ]}>
                                <View style={[
                                    styles.systemStatusDot,
                                    deviceStatus === 'running' ? styles.runningDot : styles.stoppedDot
                                ]} />
                                <Text style={[
                                    styles.systemStatusText,
                                    deviceStatus === 'running' ? styles.runningText : styles.stoppedText
                                ]}>
                                    {deviceStatus === 'running' ? 'RUNNING' : 'STOPPED'}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#581C87',
    },
    contentWrapper: {
        flex: 1,
        width: '100%',
        padding: 16,
    },
    content: {
        flex: 1,
        flexDirection: 'row',
        gap: 12,
    },
    slidersCard: {
        flex: 2,
        backgroundColor: '#6B21A8',
        borderRadius: 20,
        padding: 12,
    },
    sensorCard: {
        flex: 2,
        backgroundColor: '#6B21A8',
        borderRadius: 20,
        padding: 12,
    },
    controlCard: {
        flex: 2,
        backgroundColor: '#6B21A8',
        borderRadius: 20,
        padding: 12,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 14,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#8A2BE2',
        marginBottom: 10,
    },
    
    // Slider Styles
    sliderContainer: {
        marginTop: 5,
    },
    sliderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    controlLabel: {
        fontSize: 14,
        color: '#FFFFFF',
    },
    valueBox: {
        backgroundColor: '#F14AA1',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 5,
    },
    sliderValue: {
        fontSize: 12,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    customSliderContainer: {
        width: '100%',
        height: 35,
        justifyContent: 'center',
        paddingHorizontal: 10,
        marginTop: 5,
    },
    sliderTrack: {
        width: '100%',
        height: 12,
        backgroundColor: '#4C1D95',
        borderRadius: 6,
        position: 'relative',
        borderWidth: 1,
        borderColor: '#8B5CF6',
    },
    sliderFill: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: '#F14AA1',
        borderRadius: 6,
        minWidth: 2,
    },
    sliderThumb: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 3,
        borderColor: '#F14AA1',
        position: 'absolute',
        top: -6,
        marginLeft: -12,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },

    // Sensor Display Styles
    sensorDisplay: {
        flex: 1,
    },
    sensorActive: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },
    mainValueContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    sensorValueLabel: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 5,
    },
    sensorValue: {
        fontSize: 48,
        color: '#FFA500',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    sensorUnit: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.6)',
        marginTop: 5,
    },
    parametersGrid: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 20,
    },
    parameterItem: {
        alignItems: 'center',
        backgroundColor: 'rgba(139, 92, 246, 0.3)',
        padding: 10,
        borderRadius: 8,
        minWidth: 80,
    },
    parameterLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        marginBottom: 4,
    },
    parameterValue: {
        fontSize: 18,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        backgroundColor: 'rgba(241, 74, 161, 0.2)',
        borderRadius: 8,
        gap: 8,
    },
    statusIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#00FF00',
    },
    statusText: {
        fontSize: 12,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    sensorInactive: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 15,
    },
    inactiveText: {
        fontSize: 18,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    inactiveSubtext: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        textAlign: 'center',
    },
    readyIndicator: {
        backgroundColor: 'rgba(139, 92, 246, 0.3)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 15,
        marginTop: 10,
    },
    readyText: {
        fontSize: 12,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },

    // Control Button Styles
    buttonContainer: {
        gap: 15,
        marginBottom: 20,
    },
    controlButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 12,
        gap: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    startButton: {
        backgroundColor: 'rgba(0, 255, 0, 0.2)',
        borderWidth: 2,
        borderColor: '#00AA00',
    },
    stopButton: {
        backgroundColor: 'rgba(255, 68, 68, 0.2)',
        borderWidth: 2,
        borderColor: '#CC0000',
    },
    controlButtonActive: {
        backgroundColor: '#F14AA1',
        borderColor: '#F14AA1',
    },
    stopButtonActive: {
        backgroundColor: 'rgba(255, 68, 68, 0.4)',
        borderColor: '#FF4444',
    },
    controlButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    startButtonText: {
        color: '#00FF00',
    },
    stopButtonText: {
        color: '#FF4444',
    },
    controlButtonTextActive: {
        color: '#FFFFFF',
    },
    stopButtonTextActive: {
        color: '#FF4444',
    },
    systemStatus: {
        alignItems: 'center',
        gap: 8,
    },
    systemStatusLabel: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
    },
    systemStatusIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    systemRunning: {
        backgroundColor: 'rgba(0, 255, 0, 0.2)',
    },
    systemStopped: {
        backgroundColor: 'rgba(255, 68, 68, 0.2)',
    },
    systemStatusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    runningDot: {
        backgroundColor: '#00FF00',
    },
    stoppedDot: {
        backgroundColor: '#FF4444',
    },
    systemStatusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    runningText: {
        color: '#00FF00',
    },
    stoppedText: {
        color: '#FF4444',
    },
});

export default SensorControl;