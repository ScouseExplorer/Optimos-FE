import React from 'react';
import ResourceManagerPage from './ResourceManagerPage.jsx';
import { userDataService } from '../api/userDataService';

const OPINION_FIELDS = [
  { name: 'topic', label: 'Topic', type: 'text', required: true },
  { name: 'opinion', label: 'Your opinion', type: 'textarea', required: true },
  { name: 'confidence', label: 'Confidence (1-5)', type: 'number', min: 1, max: 5, step: 1 },
];

export default function OpinionsPage() {
  return (
    <ResourceManagerPage
      title="Opinions"
      activeNav="opinions"
      description="Record your stance on topics, with how confident you are, so your content reflects your real views."
      listFn={userDataService.listOpinions}
      createFn={userDataService.createOpinion}
      updateFn={userDataService.updateOpinion}
      deleteFn={userDataService.deleteOpinion}
      fields={OPINION_FIELDS}
    />
  );
}
