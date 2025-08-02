import React, { useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';

// Import your images
import buzzerImage from '../../Output(s3)/buzzer.png';
import fanImage from '../../Output(s3)/fan.png';
import LEDImage from '../../Output(s3)/buzzer.png';
import motorImage from '../../Output(s3)/motor.png';
import OLEDImage from '../../Output(s3)/OLED.png';
import RGBImage from '../../Output(s3)/RGB.png';
import servoImage from '../../Output(s3)/servo.png';
import vibrationImage from '../../Output(s3)/vibration.png';
import music from '../../Output(s3)/music.png';
import wifi from '../../Output(s3)/wifi.png'

interface AutomationScreenProps {
  navigation: any;
}

const CategoryCard = ({ item, index, onPress }) => {
  const [isPressed, setIsPressed] = useState(false);

  const handlePress = () => {
    setIsPressed(true);
    setTimeout(() => {
      setIsPressed(false);
      onPress();
    }, 150);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.card, isPressed && styles.cardPressed]}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        {item.image ? (
          <Image source={item.image} style={styles.cardImage} />
        ) : (
          <View style={styles.noImageContainer}>
            <Text style={styles.noImageText}>No Image</Text>
          </View>
        )}
      </View>
      
      <View style={styles.cardContent}>
        <Text 
          style={styles.cardTitle} 
          numberOfLines={2} 
          adjustsFontSizeToFit
        >
          {item.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const automationCategories = [
  { name: "RGB LED", image: RGBImage, screen: "RGBLEDScreen" },
  { name: "Vibration Motor", image: vibrationImage, screen: "VibrationMotorScreen" },
  { name: "Buzzer", image: buzzerImage, screen: "BuzzerScreen" },
  { name: "Music", image: music, screen: "MusicScreen" },
  { name: "Fan Block", image: fanImage, screen: "FanBlockScreen" },
  { name: "Servo Motor / WiFi", image: servoImage, screen: "ServoMotorWiFiScreen" },
  { name: "Motor Driver", image: motorImage, screen: "MotorDriverScreen" },
  { name: "OLED Block", image: OLEDImage, screen: "OLEDBlockScreen" },
  { name: "WIFI Block", image: wifi, screen: "ESPScreen" },
];

const OutputScreen: React.FC<AutomationScreenProps> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        style={styles.scrollView}
      >
        {automationCategories.map((item, index) => (
          <CategoryCard
            key={index}
            item={item}
            index={index}
            onPress={() => navigation.navigate(item.screen)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D1B69',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '100%',
  },
  card: {
    width: 240,
    height: 250,
    backgroundColor: 'white',
    borderRadius: 20,
    marginHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
  },
  cardPressed: {
    transform: [{ scale: 0.96 }],
    shadowOpacity: 0.12,
    elevation: 4,
  },
  imageContainer: {
    height: 190,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardImage: {
    width: '90%',
    height: '90%',
    resizeMode: 'contain',
  },
  noImageContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  noImageText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  cardContent: {
    height: 60,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c3e50',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default OutputScreen;