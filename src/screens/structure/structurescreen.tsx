import React, { useState } from 'react';
import { 
  SafeAreaView, 
  ScrollView, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image 
} from 'react-native';

interface StructureScreenProps {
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

const categories = [
  { name: "Home Surveillance", image: require('../../structure_home/homeSurvillance.jpg') },
  { name: "IOT Camera", image: require('../../structure_home/IOT.jpg') },
  { name: "Hall Sensor", image: require('../../structure_home/HallSecurityCam.jpeg') },
  { name: "Electric Cycle", image: require('../../structure_home/ElectricCycle.jpg') },
  { name: "AI Pet Feeder", image: require('../../structure_home/ai-pet-feeder.jpg') }, 
];

const StructureScreen: React.FC<StructureScreenProps> = ({ navigation }) => {
  const handleNavigation = (category: string) => {
    switch (category) {
      case "Home Surveillance":
        navigation.navigate('HomeScreenSurveillance');
        break;
      case "Hall Sensor":
        navigation.navigate('HallSensorScreen');
        break;
      case "IOT Camera":
        navigation.navigate('DevicesIotScreen');
        break;
      case "Electric Cycle":
        navigation.navigate('Dashboard');
        break;
      case "AI Pet Feeder":
        navigation.navigate('petfeeder');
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

export default StructureScreen;




// import React, { useState } from 'react';
// import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
// import Slider from '@react-native-community/slider';

// const ControlPanel = () => {
//   // State for toggle buttons
//   const [port1Active, setPort1Active] = useState(false);
//   const [port2Active, setPort2Active] = useState(false);
  
//   // State for slider value
//   const [sliderValue, setSliderValue] = useState(0);

//   return (
//     <View style={styles.container}>
//       {/* Left Pane */}
//       <View style={styles.leftPane}>
//         <View style={styles.portContainer}>
//           <Text style={styles.portLabel}>Port 1</Text>
//           <TouchableOpacity
//             style={[styles.toggleButton, port1Active && styles.toggleButtonActive]}
//             onPress={() => setPort1Active(!port1Active)}
//           >
//             <Text style={styles.toggleButtonText}>
//               {port1Active ? 'ON' : 'OFF'}
//             </Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.portContainer}>
//           <Text style={styles.portLabel}>Port 2</Text>
//           <TouchableOpacity
//             style={[styles.toggleButton, port2Active && styles.toggleButtonActive]}
//             onPress={() => setPort2Active(!port2Active)}
//           >
//             <Text style={styles.toggleButtonText}>
//               {port2Active ? 'ON' : 'OFF'}
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Right Pane */}
//       <View style={styles.rightPane}>
//         <Text style={styles.sliderLabel}>Set Value</Text>
//         <Text style={styles.sliderValue}>{sliderValue.toFixed(0)}</Text>
//         <Slider
//           style={styles.slider}
//           minimumValue={0}
//           maximumValue={100}
//           step={1}
//           value={sliderValue}
//           onValueChange={setSliderValue}
//           minimumTrackTintColor="#F14AA1"
//           maximumTrackTintColor="#6B21A8"
//           thumbTintColor="#F14AA1"
//         />
//       </View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flexDirection: 'row',
//     backgroundColor: '#581C87',
//     borderRadius: 10,
//     padding: 16,
//     height: 200,
//   },
//   leftPane: {
//     flex: 1,
//     marginRight: 16,
//     justifyContent: 'space-around',
//   },
//   rightPane: {
//     flex: 1,
//     backgroundColor: '#6B21A8',
//     borderRadius: 10,
//     padding: 16,
//     justifyContent: 'center',
//   },
//   portContainer: {
//     marginBottom: 16,
//   },
//   portLabel: {
//     color: 'white',
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 8,
//   },
//   toggleButton: {
//     backgroundColor: '#6B21A8',
//     padding: 10,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   toggleButtonActive: {
//     backgroundColor: '#F14AA1',
//   },
//   toggleButtonText: {
//     color: 'white',
//     fontWeight: 'bold',
//   },
//   sliderLabel: {
//     color: 'white',
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 16,
//   },
//   sliderValue: {
//     color: '#F14AA1',
//     fontSize: 20,
//     fontWeight: 'bold',
//     alignSelf: 'flex-end',
//     marginBottom: 8,
//     backgroundColor: '#581C87',
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 6,
//   },
//   slider: {
//     width: '100%',
//     height: 40,
//   },
// });

// export default ControlPanel;









