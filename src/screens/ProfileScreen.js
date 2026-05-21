import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {View,Text,TextInput,TouchableOpacity,Alert,StyleSheet, FlatList, Image} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, globalStyles } from '../styles/globalStyles';
import { ScrollView } from 'react-native';

const STORAGE_KEY = '@foodie_user_profile';
const FAVS_KEY = '@foodie_favorites';

const ProfileScreen = () => {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [favs, setFavs] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadProfile();
    loadTheme();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadTheme = async () =>{
    try{
      const data = await AsyncStorage.getItem('@user_theme')
      const theme = JSON.parse(data);
      setIsDarkMode(data ? theme: false);
    }catch(error){
      console.error("No se pudo cargar el tema", error);
      Alert.alert("No se pudo cargar el tema")
    }
  }

  const loadFavorites = async () => {
    try {
      const data = await AsyncStorage.getItem(FAVS_KEY);
      setFavs(data ? JSON.parse(data) : []);
    } catch (error) {
      console.error("Error cargando favoritos", error);
    }
  };

  const toggleDelete = (itemToDelete) => {
    Alert.alert(
      'Borrar de favoritos',
      '¿Estás seguro de eliminar este plato?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Borrar', 
          style: 'destructive',
          onPress: async () => {
            const newFavs = favs.filter(e => e.id !== itemToDelete.id);
            setFavs(newFavs); // Actualiza la pantalla
            await AsyncStorage.setItem(FAVS_KEY, JSON.stringify(newFavs)); // Guarda en el cel
            Alert.alert("Borrado exitosamente");
          },
        },
      ]
    );
  };

  const loadProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const storeds = JSON.parse(stored) 
      if (storeds) {
        const profile = storeds;  
        setUserName(profile.name || '');
        setUserEmail(profile.email || '');
        setUserPhone(profile.phone || '');
        setUserAddress(profile.address || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveProfile = async () => {
    try {
      const profile = {
        name: userName,
        email: userEmail,
        phone: userPhone,
        address: userAddress,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      setIsEditing(false);
      Alert.alert('¡Guardado!', 'Tu perfil ha sido actualizado.');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'No se pudo guardar el perfil.');
    }
  };

  const clearProfile = async () => {
    Alert.alert(
      'Borrar perfil',
      '¿Estás seguro de que deseas borrar toda tu información?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(STORAGE_KEY);
            setUserName('');
            setUserEmail('');
            setUserPhone('');
            setUserAddress('');
            setIsEditing(false);
            Alert.alert('Perfil borrado', 'Tu información ha sido eliminada.');
          },
        },
      ]
    );
  };


  const currentStyles = isDarkMode ? darkStyles : styles
  
  const toggleMode = async ()=>{
    try{
      let nextMode;
    switch(true){
      case isDarkMode === false:
        nextMode = true;
        break;
        case isDarkMode === true:
          nextMode = false;
          break;
          default:
            nextMode = false;
        }
        setIsDarkMode(nextMode);
        await AsyncStorage.setItem('@user_theme', JSON.stringify(nextMode))
      }catch(error){
        console.error("No se pudo cambiar modo", error);
        Alert.alert("No se pudo cambiar el tema")
      }
}

const renderFav = ({ item }) => (
    <View style={currentStyles.favCard}>
      <Image source={{ uri: item.image }} style={styles.favImage} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={currentStyles.favName}>{item.name}</Text>
        <Text style={currentStyles.favCategory}>{item.category}</Text>
      </View>
      <TouchableOpacity onPress={() => toggleDelete(item)}>
        <Text style={{ color: COLORS.error, fontWeight: '700' }}>Eliminar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <ScrollView style={globalStyles.container}>
        <View style={currentStyles.header}>
          <TouchableOpacity style={{ padding: 10, backgroundColor: isDarkMode ? '#737171' : '#f5f3f3', borderRadius: 20 }} onPress={toggleMode}>
            <Text>{isDarkMode ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}</Text>
          </TouchableOpacity>
          <Text style={globalStyles.title}>Mi Perfil 👤</Text>
        </View>

        <View style={currentStyles.formContainer}>
          <View style={currentStyles.avatarContainer}>
            <View style={currentStyles.avatar}>
              <Text style={currentStyles.avatarText}>
                {userName ? userName.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            <Text style={currentStyles.avatarName}>
              {userName || 'Sin nombre'}
            </Text>
          </View>

          <View style={globalStyles.divider} />

          <View style={currentStyles.fieldGroup}>
            <Text style={currentStyles.fieldLabel}>Nombre completo</Text>
            <TextInput
              style={[currentStyles.fieldInput, !isEditing && currentStyles.fieldDisabled]}
              value={userName}
              onChangeText={setUserName}
              placeholder="Tu nombre"
              placeholderTextColor={COLORS.disabled}
              editable={isEditing}
            />
          </View>

          <View style={currentStyles.fieldGroup}>
            <Text style={styles.fieldLabel}>Correo electrónico</Text>
            <TextInput
              style={[currentStyles.fieldInput, !isEditing && currentStyles.fieldDisabled]}
              value={userEmail}
              onChangeText={setUserEmail}
              placeholder="correo@ejemplo.com"
              placeholderTextColor={COLORS.disabled}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={isEditing}
            />
          </View>

          <View style={currentStyles.fieldGroup}>
            <Text style={currentStyles.fieldLabel}>Teléfono</Text>
            <TextInput
              style={[currentStyles.fieldInput, !isEditing && currentStyles.fieldDisabled]}
              value={userPhone}
              onChangeText={setUserPhone}
              placeholder="300 123 4567"
              placeholderTextColor={COLORS.disabled}
              keyboardType="phone-pad"
              editable={isEditing}
            />
          </View>

          <View style={currentStyles.fieldGroup}>
            <Text style={currentStyles.fieldLabel}>Dirección de entrega</Text>
            <TextInput
              style={[currentStyles.fieldInput, currentStyles.fieldMultiline, !isEditing && currentStyles.fieldDisabled]}
              value={userAddress}
              onChangeText={setUserAddress}
              placeholder="Calle, número, barrio, ciudad"
              placeholderTextColor={COLORS.disabled}
              multiline
              numberOfLines={3}
              editable={isEditing}
            />
          </View>

          <View style={currentStyles.buttonContainer}>
            {isEditing ? (
              <>
                <TouchableOpacity
                  style={[currentStyles.actionButton, currentStyles.saveButton]}
                  onPress={saveProfile}
                >
                  <Text style={currentStyles.saveButtonText}>💾 Guardar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[currentStyles.actionButton, currentStyles.cancelButton]}
                  onPress={() => {
                    setIsEditing(false);
                    loadProfile(); 
                  }}
                >
                  <Text style={currentStyles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[currentStyles.actionButton, currentStyles.editButton]}
                onPress={() => setIsEditing(true)}
              >
                <Text style={currentStyles.editButtonText}>✏️ Editar Perfil</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={globalStyles.divider} />

          <TouchableOpacity
            style={currentStyles.dangerButton}
            onPress={clearProfile}
          >
            <Text style={currentStyles.dangerButtonText}>🗑️ Borrar datos del perfil</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <View style={currentStyles.formContainer}>
            <Text style={[globalStyles.title, { marginTop: 30, fontSize: 20, marginBottom: 15 }, {color: isDarkMode ? '#ffffff' : '#000000'}]}>
        Mis Platos Favoritos ❤️
      </Text>
            <FlatList
        data={favs}
        renderItem={renderFav}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>No tienes favoritos.</Text>}
      />
      </View>
    </SafeAreaView>
  );

  
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  avatarContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  avatarName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  fieldMultiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  fieldDisabled: {
    backgroundColor: '#F3F4F6',
    color: COLORS.textSecondary,
  },
  buttonContainer: {
    marginTop: 8,
    gap: 10,
  },
  actionButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: COLORS.secondary,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: COLORS.primary,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  dangerButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerButtonText: {
    color: COLORS.error,
    fontSize: 15,
    fontWeight: '600',
  },
  debugBox: {
    marginTop: 20,
    padding: 14,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderStyle: 'dashed',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: '#3B82F6',
    fontFamily: 'monospace',
    marginBottom: 2,
  },

  favCard: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
  },
  favImage: { width: 50, height: 50, borderRadius: 8 },
  favName: { fontSize: 16, fontWeight: '700' },
  favCategory: { fontSize: 12, color: COLORS.textSecondary }
});

const darkStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    backgroundColor: '#121212', // Fondo oscuro profundo
  },
  avatarContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary, // Mantienes el color de marca
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  avatarName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F3F4F6', // Blanco suave
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF', // Gris claro para etiquetas
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: '#374151', // Borde oscuro sutil
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#FFFFFF', // Texto de entrada blanco
    backgroundColor: '#1F2937', // Fondo de input gris oscuro
  },
  fieldMultiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  fieldDisabled: {
    backgroundColor: '#111827',
    color: '#6B7280',
    borderColor: '#1F2937',
  },
  buttonContainer: {
    marginTop: 8,
    gap: 10,
  },
  actionButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: COLORS.secondary,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  cancelButtonText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: COLORS.primary,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  dangerButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerButtonText: {
    color: '#EF4444', // Rojo legible en oscuro
    fontSize: 15,
    fontWeight: '600',
  },
  debugBox: {
    marginTop: 20,
    padding: 14,
    backgroundColor: '#1E293B', // Azul muy oscuro
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    borderStyle: 'dashed',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#60A5FA', // Azul claro brillante
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: '#94A3B8',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  favCard: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#1F2937', // Elevación visual en fondo oscuro
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
    alignItems: 'center',
    // En Android, elevation se ve diferente, bajamos un poco la intensidad
    elevation: 4, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
  },
  favImage: { 
    width: 50, 
    height: 50, 
    borderRadius: 8,
    opacity: 0.9 // Un poco menos de brillo para las imágenes
  },
  favName: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#F9FAFB' 
  },
  favCategory: { 
    fontSize: 12, 
    color: '#9CA3AF' 
  }
});

export default ProfileScreen;
