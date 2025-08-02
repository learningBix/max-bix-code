import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';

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
        <Image source={item.image} style={styles.cardImage} />
      </View>
      
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.name}</Text>
      </View>
    </TouchableOpacity>
  );
};

const automationCategories = [
  { name: 'Night Lamp', image: require('../../main/smartLamp.jpg'), screen: 'NightLamp' },
  { name: 'Morning Alarm', image: require('../../main/MorningAlarm.png'), screen: 'MorningAlarmScreen' },
  { name: 'Smart Irrigation', image: require('../../main/SmartIrigation.jpg'), screen: 'SmartIrrigationScreen' },
  { name: 'Door Alarm', image: require('../../main/doorAlarm.jpg'), screen: 'DoorAlarmScreen' },
  // { name: 'Water Overflow', image: require('../../main/WaterOverflow.jpg'), screen: 'WaterOverflowScreen' },
  // { name: 'Pet Feeder', image: require('../../main/pet_feeder.jpg'), screen: 'PetFeederScreen' },
  // { name: 'Person Counter', image: require('../../main/perosonCounter.jpg'), screen: 'PersonCounterScreen' },
  // { name: 'Liquid Dispenser', image: require('../../main/Liquidispenser.jpg'), screen: 'LiquidDispenserScreen' },
];

const AutomationScreen: React.FC<AutomationScreenProps> = ({ navigation }) => {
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
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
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
  },
});

export default AutomationScreen;