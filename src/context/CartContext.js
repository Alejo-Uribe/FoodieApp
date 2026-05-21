import React from 'react';
import { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CartContext = createContext();
const CART_STORAGE_KEY = '@foodie_cart';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadCart();
  }, []);


  useEffect(() => {
    const total = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(total);
  }, [cartItems]); 

  const loadCart = async () => {
    try {
      const storedData = await AsyncStorage.getItem(CART_STORAGE_KEY)
      if(storedData)
        setCartItems(JSON.parse(storedData));

    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  const saveCart = async (items) => {
    try {
      const jsonValue = JSON.stringify(items)
      await AsyncStorage.setItem(CART_STORAGE_KEY, jsonValue); 
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  };
  
const addToCart = (dish) => {
    const existingIndex = cartItems.findIndex(item => item.id === dish.id);
    let updatedCart = [...cartItems, ];

    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += 1;
    } else {
      updatedCart.push({ ...dish, quantity: 1, notes: '' });
    }
    
    setCartItems(updatedCart);
    saveCart(updatedCart);
  };

  // F08: Función para restar o eliminar si llega a 0
  const updateQuantity = (dishId, change) => {
    let updatedCart = cartItems.map(item => {
      if (item.id === dishId) {
        return { ...item, quantity: item.quantity + change };
      }
      return item;
    }).filter(item => item.quantity > 0); // Si es 0, se elimina automáticamente

    setCartItems(updatedCart);
    saveCart(updatedCart);
  };
  
  const removeFromCart = (dishId) => {
    const updatedCart = cartItems.filter(c => c.id !== dishId)
    setCartItems(updatedCart); 
    saveCart(updatedCart);
  };

  const clearCart = () => {
    setCartItems([]);
    saveCart([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

   const getCartSubTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };


  const getTax = () => getCartSubTotal() * 0.19;
  const getTotalWithTax = () => getCartSubTotal() + getTax();

  const updateNotes = (id, text) =>{
    let updatedCart = cartItems.map(item =>{
      if(item.id === id){
        return {...item, notes: text};
      }
      return item
    })
    setCartItems(updatedCart);
    saveCart(updatedCart);
  }

 return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        addToCart,
        updateQuantity, // Nuevo para F08
        removeFromCart,
        clearCart,
        getCartTotal,
        getTax,
        getTotalWithTax,
        updateNotes
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
