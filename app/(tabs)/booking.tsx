import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
];

type Service = {
  id: string;
  name: string;
  price: number;
};

export default function HomeScreen() {
  //State for services
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true); // Add loading state

  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');

  // Load services when screen opens
  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'adminConfig', 'services');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const servicesArray = Object.keys(data).map(name => ({
          id: name,
          name: name,
          price: data[name].price || 0
        }));
        setServices(servicesArray);
      } else {
        setServices([
          { id: '1', name: 'Haircut', price: 25 },
          { id: '2', name: 'Beard Trim', price: 10 },
        ]);
      }
    } catch (error) {
      console.error('Error loading services:', error);
      setServices([
        { id: '1', name: 'Haircut', price: 25 },
        { id: '2', name: 'Beard Trim', price: 10 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleServiceSelection = (service: Service) => {
    setSelectedServices((prevServices) => {
      const exists = prevServices.some((s) => s.id === service.id);
      if (exists) {
        return prevServices.filter((s) => s.id !== service.id);
      } else {
        return [...prevServices, service];
      }
    });
  };

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleBooking = () => {
    if (!name.trim()) {
      Alert.alert('Missing Info', 'Please enter your full name.');
      return;
    }

    const phoneRegex = /^[0-9\-\+\s]{8,15}$/;
    if (!phoneRegex.test(phone.trim())) {
      Alert.alert('Invalid Phone', 'Please enter a valid phone number.');
      return;
    }

    if (selectedServices.length === 0 || !selectedTime) {
      Alert.alert('Incomplete', 'Please select at least one service, date, and time slot.');
      return;
    }

    const serviceNames = selectedServices.map((s) => s.name).join(', ');
    const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

    Alert.alert(
      'Booking Confirmed! 🎉',
      `Name: ${name}\nPhone: ${phone}\nServices: ${serviceNames}\nTotal Price: $${totalPrice.toFixed(
        2
      )}\nDate: ${date.toDateString()}\nTime: ${selectedTime}`
    );
  };

  // Show loading while fetching services
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading services...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Barber Shop Booking</Text>

      {/* 1. Contact Information */}
      <Text style={styles.sectionTitle}>1. Contact Information</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Full Name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        <TextInput
          style={styles.textInput}
          placeholder="Phone Number (e.g. +1234567890)"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
      </View>

      {/* 2. Service Selection - USING services FROM FIRESTORE */}
      <Text style={styles.sectionTitle}>2. Select Services</Text>
      <View style={styles.listContainer}>
        {services.length === 0 ? (
          <Text style={styles.emptyText}>No services available</Text>
        ) : (
          services.map((item) => {
            const isSelected = selectedServices.some((s) => s.id === item.id);

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.card,
                  isSelected && styles.selectedCard,
                ]}
                onPress={() => toggleServiceSelection(item)}
              >
                <Text
                  style={[
                    styles.cardText,
                    isSelected && styles.selectedCardText,
                  ]}
                >
                  {item.name}
                </Text>
                <Text
                  style={[
                    styles.cardPrice,
                    isSelected && styles.selectedCardText,
                  ]}
                >
                  ${item.price.toFixed(2)}
                </Text>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* 3. Date Selection */}
      <Text style={styles.sectionTitle}>3. Choose Date</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={styles.dateButtonText}>{date.toDateString()}</Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={handleDateChange}
        />
      )}

      {/* 4. Time Slot Selection */}
      <Text style={styles.sectionTitle}>4. Select Time</Text>
      <View style={styles.timeGrid}>
        {TIME_SLOTS.map((time) => (
          <TouchableOpacity
            key={time}
            style={[
              styles.timeChip,
              selectedTime === time && styles.selectedTimeChip,
            ]}
            onPress={() => setSelectedTime(time)}
          >
            <Text
              style={[
                styles.timeChipText,
                selectedTime === time && styles.selectedTimeChipText,
              ]}
            >
              {time}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Confirm Button */}
      <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
        <Text style={styles.bookButtonText}>Confirm Appointment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1a1a1a',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    color: '#333',
  },
  inputContainer: {
    gap: 10,
  },
  textInput: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontSize: 16,
  },
  listContainer: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedCard: {
    borderColor: '#007AFF',
    backgroundColor: '#eef6ff',
  },
  cardText: {
    fontSize: 16,
    color: '#333',
  },
  selectedCardText: {
    fontWeight: 'bold',
    color: '#007AFF',
  },
  cardPrice: {
    fontSize: 14,
    color: '#666',
  },
  dateButton: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  dateButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedTimeChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  timeChipText: {
    fontSize: 14,
    color: '#333',
  },
  selectedTimeChipText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    paddingVertical: 20,
  },
  bookButton: {
    marginTop: 30,
    marginBottom: 40,
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
