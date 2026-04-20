import { useState, useEffect, useCallback } from 'react';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase.config';

function lsKey(houseId) { return `gh_reviews_${houseId}`; }

function loadFromStorage(houseId) {
  try { return JSON.parse(localStorage.getItem(lsKey(houseId))) ?? []; }
  catch { return []; }
}

function saveToStorage(houseId, reviews) {
  localStorage.setItem(lsKey(houseId), JSON.stringify(reviews));
}

export function useReviews(houseId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!houseId) return;
    setLoading(true);
    if (isFirebaseConfigured) {
      const q = query(collection(db, 'reviews'), where('houseId', '==', houseId));
      const snap = await getDocs(q);
      setReviews(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } else {
      setReviews(loadFromStorage(houseId));
    }
    setLoading(false);
  }, [houseId]);

  useEffect(() => { load(); }, [load]);

  const addReview = async (payload) => {
    const review = { ...payload, houseId, createdAt: new Date().toISOString() };
    if (isFirebaseConfigured) {
      const ref = await addDoc(collection(db, 'reviews'), { ...review, createdAt: serverTimestamp() });
      review.id = ref.id;
    } else {
      review.id = Date.now().toString();
      const updated = [review, ...loadFromStorage(houseId)];
      saveToStorage(houseId, updated);
    }
    setReviews(prev => [review, ...prev]);
    return review;
  };

  const avgRating = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : null;

  return { reviews, loading, addReview, avgRating };
}
