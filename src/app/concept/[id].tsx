import { useLocalSearchParams } from 'expo-router';

import { findConcept } from '@/concepts/registry';
import { ConceptScreen } from '@/steps/ConceptScreen';

import NotFound from '../+not-found';

export default function ConceptRoute() {
  const { id, step } = useLocalSearchParams<{ id: string; step?: string }>();
  const concept = findConcept(id);
  return concept ? <ConceptScreen key={concept.id} concept={concept} openReview={step === 'review'} /> : <NotFound />;
}
