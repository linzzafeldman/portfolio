import type { SiteCase } from './cms/model';

export function newWorkflowProject(): SiteCase {
  return {
    name: '',
    tone: 'dark',
    showArtworkPreviews: true,
    darkenCard: false,
    coverPosition: 'center',
    credits: ['Project', 'Role', 'Tools'].map(label => ({ label, text: '' })),
    cover: [],
    sections: ['Source materials', 'Iterations', 'Result'].map(title => ({
      title, text: '', images: [],
    })),
  };
}
