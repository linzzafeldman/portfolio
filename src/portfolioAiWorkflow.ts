import type { PortfolioProject } from './portfolioProject';

export const aiWorkflowStages: PortfolioProject[] = [
  {
    name: 'Exploration', number: '001', tone: 'dark',
    credits: [['stage', 'Exploration'], ['focus', 'Visual direction']],
    cover: [null],
    sections: [
      { title: 'References', text: 'Which qualities in a reference are worth carrying forward? Look at the framing, the light and the relationship between colours.', images: [null, null] },
      { title: 'Prompt studies', text: 'Keep the subject fixed and change one part of the prompt at a time. Compare what happens to the composition.', images: [null, null] },
      { title: 'Selection', text: 'Compare the studies against the brief and pick a direction to develop.', images: [null, null] },
    ],
  },
  {
    name: 'Development', number: '002', tone: 'light',
    credits: [['stage', 'Development'], ['focus', 'Image refinement']],
    cover: [null],
    sections: [
      { title: 'Variations', text: 'Explore alternate compositions within the selected direction.', images: [null, null] },
      { title: 'Refinement', text: 'Adjust the details that draw attention away from the subject.', images: [null, null] },
      { title: 'Sequence', text: 'View the images together to check how light, colour and framing carry across the set.', images: [null, null] },
    ],
  },
  {
    name: 'Output', number: '003', tone: 'dark',
    credits: [['stage', 'Output'], ['focus', 'Final delivery']],
    cover: [null],
    sections: [
      { title: 'Final selection', text: 'Bring together the images chosen for delivery.', images: [null, null] },
      { title: 'Formats', text: 'Check each crop at its intended size, paying attention to the subject and the space around it.', images: [null, null] },
      { title: 'Delivery', text: 'Review the final exports alongside one another before handoff.', images: [null, null] },
    ],
  },
];
