import React, { useState, useEffect } from 'react';
import { 
  ScrollView, 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  Image, 
  Animated,
  Dimensions 
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';

const { width } = Dimensions.get('window');

type HomeScreenProps = {
    navigation: StackNavigationProp<RootStackParamList, 'Home'>;
};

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

const categories = [
    { name: "Structure", image: require('../../structure/Structure.jpg') },
    { name: "Automation", image: require('../../structure/Automation.png') },
    { name: "AI", image: require('../../structure/AI.jpg') },
    { name: "Robotic Car", image: require('../../structure/robotic_car.jpg') },
    { name: "Sensors", image: require('../../structure/Sensor.jpg') },
    { name: "Input", image: require('../../structure/input.png') },
    { name: "Output", image: require('../../structure/output.png') },
];

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
    const handleNavigation = (category: string) => {
        switch (category) {
            case "Structure":
                navigation.navigate('StructureScreen');
                break;
            case "Automation":
                navigation.navigate('AutomationScreen');
                break;
            case "Output":
                navigation.navigate('OutputScreen');
                break;
            case "Robotic Car":
                navigation.navigate('Roboticsscreen');
                break;
            case "Input":
                navigation.navigate('InputHiveStatus');
                break;
            case "Sensors":
                navigation.navigate('SensorHiveStatus');
                break;
            case "AI":
                navigation.navigate('AIScreen');
                break;
            default:
                console.log("No screen assigned for this category");
                break;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
                style={styles.scrollView}
            >
                {categories.map((item, index) => (
                    <CategoryCard
                        key={index}
                        item={item}
                        index={index}
                        onPress={() => handleNavigation(item.name)}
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

export default HomeScreen;