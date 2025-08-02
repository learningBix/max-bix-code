import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions, PanResponder } from 'react-native';
import { Switch } from 'react-native-paper';
import { WebView } from 'react-native-webview';
import dgram from 'react-native-udp';
import { Buffer } from 'buffer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');

const HomeScreenSurveillance = () => {
    const insets = useSafeAreaInsets();
    const [toggleEnabled, setToggleEnabled] = useState(false);
    const [sliderValue, setSliderValue] = useState(90); // Start at 90 degrees (middle position)
    const lastSentTime = useRef(0);
    const sliderRef = useRef(null);
    const [sliderWidth, setSliderWidth] = useState(0);

    const handleToggle = () => setToggleEnabled((prev) => !prev);

    const sendServoCommand = (angle) => {
        const now = Date.now();
        if (now - lastSentTime.current < 50) return;
        lastSentTime.current = now;

        const client = dgram.createSocket('udp4');
        client.on('error', (err) => {
            console.error('UDP Socket Error:', err);
            client.close();
        });

        client.bind(0, () => {
            const message = Buffer.from([0xC3, angle]);
            client.send(message, 0, message.length, 8888, 'esptest.local', (error) => {
                if (error) console.error('UDP Send Error:', error);
                client.close();
            });
        });
    };

    const updateSliderValue = (xPosition) => {
        const relativeX = Math.max(0, Math.min(xPosition, sliderWidth));
        const newValue = Math.round((relativeX / sliderWidth) * 180); // 0 to 180 degrees
        setSliderValue(newValue);
        sendServoCommand(newValue);
    };

    const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
            if (sliderRef.current) {
                sliderRef.current.measure((fx, fy, width, height, px, py) => {
                    const touchX = evt.nativeEvent.locationX;
                    updateSliderValue(touchX);
                });
            }
        },
        onPanResponderMove: (evt, gestureState) => {
            if (sliderRef.current) {
                sliderRef.current.measure((fx, fy, width, height, px, py) => {
                    const touchX = gestureState.moveX - px;
                    updateSliderValue(touchX);
                });
            }
        },
    });

    return (
        <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>  
            <View style={styles.contentWrapper}>
                <View style={styles.content}>
                    {/* Camera Card - Left Panel */}
                    <View style={styles.cameraCard}>
                        {toggleEnabled ? (
                            <View style={styles.webviewWrapper}>
                                <WebView
                                    source={{ uri: `http://esptest.local:81/stream?time=${Date.now()}` }}
                                    style={styles.webview}
                                    allowsFullscreenVideo={false}
                                    scrollEnabled={false}
                                    originWhitelist={['*']}
                                    mixedContentMode="always"
                                    javaScriptEnabled={true}
                                    domStorageEnabled={true}
                                />
                            </View>
                        ) : (
                            <View style={styles.cameraOff}>
                                <Ionicons name="videocam-off" size={48} color="#5C2E91" style={{ marginBottom: 12 }} />
                                <Text style={styles.cameraOffText}>Stream Here</Text>
                                <Text style={styles.cameraOffSubtext}>Toggle switch to start streaming</Text>
                            </View>
                        )}
                    </View>

                    {/* Controls Card - Right Panel */}
                    <View style={styles.controlsCard}>
                        {/* Stream Controls */}
                        <View style={styles.controlsSection}>
                            <View style={styles.sectionHeader}>
                                <Ionicons name="power" size={20} color="#FFA500" />
                                <Text style={styles.sectionTitle}>STREAM CONTROLS</Text>
                            </View>
                            <View style={styles.divider} />
                            
                            <View style={styles.toggleContainer}>
                                <Text style={styles.controlLabel}>Toggle Stream</Text>
                                <Switch value={toggleEnabled} onValueChange={handleToggle} color="#F14AA1" />
                            </View>
                        </View>

                        {/* Servo Controls */}
                        <View style={styles.controlsSection}>
                            <View style={styles.sectionHeader}>
                                <Ionicons name="settings" size={20} color="#FFA500" />
                                <Text style={styles.sectionTitle}>SERVO CONTROLS</Text>
                            </View>
                            <View style={styles.divider} />
                            
                            <View style={styles.sliderContainer}>
                                <View style={styles.sliderHeader}>
                                    <Text style={styles.controlLabel}>Servo Angle</Text>
                                    <View style={styles.valueBox}>
                                        <Text style={styles.sliderValue}>{sliderValue}°</Text>
                                    </View>
                                </View>

                                {/* Custom Servo Slider */}
                                <View style={styles.sliderWrapper}>
                                    <View
                                        style={styles.customSliderContainer}
                                        ref={sliderRef}
                                        onLayout={(event) => {
                                            setSliderWidth(event.nativeEvent.layout.width);
                                        }}
                                        {...panResponder.panHandlers}
                                    >
                                        <View style={styles.sliderTrack}>
                                            <View style={[styles.sliderFill, { width: `${(sliderValue / 180) * 100}%` }]} />
                                            <View style={[
                                                styles.sliderThumb, 
                                                { 
                                                    left: `${(sliderValue / 180) * 100}%`,
                                                    marginLeft: -10,
                                                }
                                            ]} />
                                        </View>
                                    </View>
                                </View>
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
        backgroundColor: '#3F1D68',
    },
    contentWrapper: {
        flex: 1,
        width: '100%',
        padding: 16,
    },
    content: {
        flex: 1,
        flexDirection: 'row',
        gap: 16,
    },
    cameraCard: {
        flex: 3,
        backgroundColor: '#2A0C4E',
        borderRadius: 20,
        padding: 12,
        minHeight: 300,
    },
    webviewWrapper: {
        flex: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    webview: {
        flex: 1,
        backgroundColor: 'black',
    },
    cameraOff: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
    },
    cameraOffText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#5C2E91',
        marginBottom: 4,
    },
    cameraOffSubtext: {
        fontSize: 14,
        color: '#8A6BB1',
        textAlign: 'center',
    },
    controlsCard: {
        flex: 2,
        backgroundColor: '#652D90',
        borderRadius: 20,
        padding: 20,
        overflow: 'hidden',
    },
    controlsSection: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 14,
        color: '#FFFFFF',
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    divider: {
        height: 1,
        backgroundColor: '#8A2BE2',
        marginBottom: 16,
    },
    toggleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    controlLabel: {
        fontSize: 14,
        color: '#FFFFFF',
        fontWeight: '500',
    },
    sliderContainer: {
        marginTop: 8,
    },
    sliderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    valueBox: {
        backgroundColor: '#F14AA1',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        minWidth: 50,
        alignItems: 'center',
    },
    sliderValue: {
        fontSize: 12,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    sliderWrapper: {
        paddingHorizontal: 0,
        paddingVertical: 8,
        marginHorizontal: 0,
    },
    customSliderContainer: {
        width: '100%',
        height: 32,
        justifyContent: 'center',
        paddingHorizontal: 10,
    },
    sliderTrack: {
        width: '100%',
        height: 8,
        backgroundColor: '#4C1D95',
        borderRadius: 4,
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
        borderRadius: 4,
        minWidth: 2,
    },
    sliderThumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#F14AA1',
        position: 'absolute',
        top: -6,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
});

export default HomeScreenSurveillance;