import React from 'react';
import ResourceManagerPage from './ResourceManagerPage.jsx';
import { userDataService } from '../api/userDataService';

const EXPERIENCE_FIELDS = [
  { name: 'title', label: 'Title', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  { name: 'category', label: 'Category', type: 'text' },
  { name: 'experience_date', label: 'Date', type: 'date', asDateTime: true },
  { name: 'importance', label: 'Importance (1-5)', type: 'number', min: 1, max: 5, step: 1, defaultValue: 3, required: true },
];

export default function ExperiencesPage() {
  return (
    <ResourceManagerPage
      title="Experiences"
      activeNav="experiences"
      description="Capture personal stories and moments, rated by importance, to draw on when creating content."
      listFn={userDataService.listExperiences}
      createFn={userDataService.createExperience}
      updateFn={userDataService.updateExperience}
      deleteFn={userDataService.deleteExperience}
      fields={EXPERIENCE_FIELDS}
    />
  );
}
