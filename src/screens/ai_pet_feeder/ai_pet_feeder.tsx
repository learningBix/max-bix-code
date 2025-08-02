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
    const [sliderValue, setSliderValue] = useState(0);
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
        const newValue = Math.round((relativeX / sliderWidth) * 180);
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
                                    source={{ uri: `http://98.70.77.148:5999/animal_feed` }}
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
                                <Text style={styles.cameraOffText}>Stream Here</Text>
                            </View>
                        )}
                    </View>

                    {/* Controls Card - Right Panel */}
                    <View style={styles.controlsCard}>
                        {/* Stream Controls */}
                        <View style={styles.sectionHeader}>
                            <Ionicons name="power" size={20} color="#FFA500" />
                            <Text style={styles.sectionTitle}>STREAM CONTROLS</Text>
                        </View>
                        <View style={styles.divider} />
                        
                        <View style={styles.toggleContainer}>
                            <Text style={styles.controlLabel}>Toggle Stream</Text>
                            <Switch value={toggleEnabled} onValueChange={handleToggle} color="#FFFFFF" />
                        </View>

                        {/* Servo Controls */}
                        <View style={[styles.sectionHeader, { marginTop: 20 }]}>
                            <Ionicons name="settings" size={20} color="#FFA500" />
                            <Text style={styles.sectionTitle}>TIME CONTROL</Text>
                        </View>
                        <View style={styles.divider} />
                        
                        <View style={styles.sliderContainer}>
                            <View style={styles.sliderHeader}>
                                <Text style={styles.controlLabel}>SET TIME </Text>
                                <View style={styles.valueBox}>
                                    <Text style={styles.sliderValue}>{sliderValue} s</Text>
                                </View>
                            </View>
                            
                            {/* Custom Slider Implementation */}
                            <View
                                style={styles.customSliderContainer}
                                ref={sliderRef}
                                onLayout={(event) => {
                                    setSliderWidth(event.nativeEvent.layout.width);
                                }}
                                {...panResponder.panHandlers}
                            >
                                <View style={styles.sliderTrack}>
                                    <View style={[styles.sliderFill, { width: `${(sliderValue/180)*100}%` }]} />
                                    <View style={[styles.sliderThumb, { left: `${(sliderValue/180)*100}%` }]} />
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
        gap: 16,
    },
    cameraCard: {
        flex: 3,
        backgroundColor: '#2A0C4E',
        borderRadius: 20,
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
        fontSize: 28,
        fontWeight: 'bold',
        color: '#5C2E91',
        fontFamily: 'Roboto-Bold',
    },
    controlsCard: {
        flex: 2,
        backgroundColor: '#6B21A8',
        borderRadius: 20,
        padding: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: 'bold',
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
        marginBottom: 24,
    },
    controlLabel: {
        fontSize: 16,
        color: '#FFFFFF',
    },
    sliderContainer: {
        marginTop: 8,
    },
    sliderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    valueBox: {
        backgroundColor: '#F14AA1', // Pink from your palette
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 6,
    },
    sliderValue: {
        fontSize: 14,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    // Custom slider styles
    customSliderContainer: {
        width: '100%',
        height: 40,
        justifyContent: 'center',
        paddingHorizontal: 5,
    },
    sliderTrack: {
        width: '100%',
        height: 8,
        backgroundColor: '#6B21A8', // Middle purple from your palette
        borderRadius: 4,
        position: 'relative',
    },
    sliderFill: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: 'yellow', // Pink from your palette
        borderRadius: 4,
    },
    sliderThumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#581C87', // Deep purple border
        position: 'absolute',
        top: -6,
        marginLeft: -10,
        elevation: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default HomeScreenSurveillance;

