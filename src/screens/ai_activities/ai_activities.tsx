import React from 'react';
import { SafeAreaView, ScrollView, View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

interface AutomationScreenProps {
  navigation: any;
}

const aiCategories = [
  { name: "Camera Based Activity", icon: "camera", screen: "SensorControl", image: require('../ai_activities/ai_images/CameraBase(1).jpg') },
  { name: "Voice Based Activity", icon: "microphone", screen: "VoiceActivityScreen", image: require('../ai_activities/ai_images/voiceBase(1).jpg') },
];

const Aibased: React.FC<AutomationScreenProps> = ({ navigation }) => {
  const handlePress = (screen: string) => {
    navigation.navigate(screen);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.centeredContainer}>
       
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollView}
        >
          {aiCategories.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handlePress(item.screen)}
              style={styles.box}
              activeOpacity={0.85}
            >
              <Image source={item.image} style={styles.image} />
              <Text style={styles.boxText}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6B21A8',  
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  centeredContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#fff',
    textAlign: 'center',
  },
  scrollView: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  box: {
    width: 286,
    height: 260,
    marginHorizontal: 15,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#581C87',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff', 
  },
  boxText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#581C87',  
    textAlign: 'center',
    marginTop: 8,
    textShadowColor: '#fff2',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  image: {
    width: '95%',
    height: '70%',
    borderRadius: 10,
    resizeMode: 'cover',
  },
});

export default Aibased;