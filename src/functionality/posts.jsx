import React from 'react';
import ResourceManagerPage from './ResourceManagerPage.jsx';
import { userDataService } from '../api/userDataService';

const POST_FIELDS = [
  { name: 'content', label: 'Post content', type: 'textarea', rows: 8, required: true },
  { name: 'topic', label: 'Topic', type: 'text' },
  { name: 'post_format', label: 'Format', type: 'text', help: 'e.g. text, carousel, poll.' },
  { name: 'hook_type', label: 'Hook type', type: 'text' },
  { name: 'media_type', label: 'Media type', type: 'text' },
  { name: 'linkedin_post_id', label: 'LinkedIn post ID', type: 'text' },
  { name: 'posted_at', label: 'Posted at', type: 'datetime' },
  { name: 'impressions', label: 'Impressions', type: 'number', min: 0, step: 1 },
  { name: 'likes', label: 'Likes', type: 'number', min: 0, step: 1 },
  { name: 'comments', label: 'Comments', type: 'number', min: 0, step: 1 },
  { name: 'reposts', label: 'Reposts', type: 'number', min: 0, step: 1 },
  { name: 'engagement_rate', label: 'Engagement rate', type: 'number', min: 0, step: 'any' },
];

export default function PostsPage() {
  return (
    <ResourceManagerPage
      title="Posts"
      activeNav="posts"
      description="Log your past LinkedIn posts and their performance (impressions, likes, comments, reposts) so your content history can be analysed."
      listFn={userDataService.listPosts}
      createFn={userDataService.createPost}
      updateFn={userDataService.updatePost}
      deleteFn={userDataService.deletePost}
      fields={POST_FIELDS}
    />
  );
}
