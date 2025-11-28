interface BenefitItem {
    icon?: string;
    title: string;
    description: string;
  }
  
  interface TestimonialItem {
    name: string;
    role: string;
    quote: string;
    avatar?: string;
  }
  
  interface ContentSection {
    id: string;
    title: string;
    type: 'text' | 'benefits' | 'testimonials' | 'cta';
    content: string;
    items?: BenefitItem[] | TestimonialItem[];
    buttonText?: string;
  }
  
  export interface WorkingAtEsimData {
    title: string;
    description: string;
    sections: ContentSection[];
  }
  
  export const workingAtEsimData: WorkingAtEsimData = {
    title: 'working-at-esim-title',
    description: 'working-at-esim-description',
    sections: [
      {
        id: '1',
        title: 'working-at-esim-our-culture-title',
        type: 'text',
        content: 'working-at-esim-our-culture-content'
      },
      {
        id: '2',
        title: 'working-at-esim-benefits-title',
        type: 'benefits',
        content: 'working-at-esim-benefits-intro',
        items: [
          {
            icon: '💰',
            title: 'working-at-esim-benefit-competitive-salary-title',
            description: 'working-at-esim-benefit-competitive-salary-desc'
          },
          {
            icon: '🏝️',
            title: 'working-at-esim-benefit-flexible-time-title',
            description: 'working-at-esim-benefit-flexible-time-desc'
          },
          {
            icon: '🌎',
            title: 'working-at-esim-benefit-remote-title',
            description: 'working-at-esim-benefit-remote-desc'
          },
          {
            icon: '📚',
            title: 'working-at-esim-benefit-learning-title',
            description: 'working-at-esim-benefit-learning-desc'
          },
          {
            icon: '❤️',
            title: 'working-at-esim-benefit-health-title',
            description: 'working-at-esim-benefit-health-desc'
          },
          {
            icon: '🎉',
            title: 'working-at-esim-benefit-events-title',
            description: 'working-at-esim-benefit-events-desc'
          }
        ]
      },
      {
        id: '3',
        title: 'working-at-esim-team-title',
        type: 'testimonials',
        content: 'working-at-esim-team-intro',
        items: [
          {
            name: 'working-at-esim-testimonial-1-name',
            role: 'working-at-esim-testimonial-1-role',
            quote: 'working-at-esim-testimonial-1-quote',
            avatar: '/images/team/member1.jpg'
          },
          {
            name: 'working-at-esim-testimonial-2-name',
            role: 'working-at-esim-testimonial-2-role',
            quote: 'working-at-esim-testimonial-2-quote',
            avatar: '/images/team/member2.jpg'
          }
        ]
      },
      {
        id: '4',
        title: 'working-at-esim-join-title',
        type: 'cta',
        content: 'working-at-esim-join-content',
        buttonText: 'working-at-esim-join-button'
      }
    ]
  };