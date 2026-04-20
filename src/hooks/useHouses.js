import { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase.config';
import { MOCK_HOUSES } from '../data/houses';

// Synchronously reads avg rating from localStorage for a given house
function getStoredRating(houseId, fallback) {
  try {
    const reviews = JSON.parse(localStorage.getItem(`gh_reviews_${houseId}`)) ?? [];
    if (!reviews.length) return fallback;
    return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  } catch {
    return fallback;
  }
}

export function useHouses(filters) {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      let data = [];
      if (isFirebaseConfigured) {
        const snap = await getDocs(collection(db, 'houses'));
        data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } else {
        data = MOCK_HOUSES;
      }

      // Apply filters client-side
      data = data.filter(h => {
        if (h.price > filters.maxPrice) return false;
        if (filters.amenities.length && !filters.amenities.every(a => h.amenities.includes(a))) return false;
        if (filters.guests && h.guests < filters.guests) return false;
        if (filters.minRating) {
          const rating = getStoredRating(h.id, h.rating);
          if (rating < filters.minRating) return false;
        }
        return true;
      });

      setHouses(data);
      setLoading(false);
    };
    load();
  }, [filters]);

  return { houses, loading };
}

export function useHouse(id) {
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      if (isFirebaseConfigured) {
        const snap = await getDoc(doc(db, 'houses', id));
        setHouse(snap.exists() ? { id: snap.id, ...snap.data() } : null);
      } else {
        setHouse(MOCK_HOUSES.find(h => h.id === id) ?? null);
      }
      setLoading(false);
    };
    load();
  }, [id]);

  return { house, loading };
}

export async function createBooking(payload) {
  if (isFirebaseConfigured) {
    await addDoc(collection(db, 'bookings'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } else {
    // LocalStorage fallback for demo
    const bookings = JSON.parse(localStorage.getItem('gh_bookings') ?? '[]');
    bookings.push({ ...payload, createdAt: new Date().toISOString(), id: Date.now().toString() });
    localStorage.setItem('gh_bookings', JSON.stringify(bookings));
  }
}
