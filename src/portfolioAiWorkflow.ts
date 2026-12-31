import type { SiteCase } from './cms/model';

export function newWorkflowProject(): SiteCase {
  return {
    name: '',
    tone: 'dark',
    showArtworkPreviews: true,
    darkenCard: false,
    coverPosition: 'center',
    credits: ['The problem', 'The solution', 'My contribution'].map(label => ({ label, text: '' })),
    cover: [],
    sections: [{ title: '', text: '', images: [] }],
  };
}
