import { useSyncExternalStore } from 'react';
import { getSegmentsSnapshot, subscribeSegments } from '@/lib/segments/mockSegments';

export function useSegmentsStore() {
  return useSyncExternalStore(subscribeSegments, getSegmentsSnapshot, getSegmentsSnapshot);
}
