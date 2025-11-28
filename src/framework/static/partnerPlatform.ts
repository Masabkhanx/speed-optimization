interface PlatformFeature {
    icon: string;
    title: string;
    description: string;
  }
  
  interface Integration {
    name: string;
    logo: string;
  }
  
  interface Metric {
    value: string;
    label: string;
    description?: string;
  }
  
  interface Benefit {
    title: string;
    description: string;
    icon: string;
  }
  
  interface ContentSection {
    id: string;
    title: string;
    type: 'text' | 'features' | 'benefits' | 'integrations' | 'cta';
    content: string;
    items?: PlatformFeature[];
    buttonText?: string;
  }
  
  interface HeroSection {
    title: string;
    subtitle: string;
    primaryButton: string;
    secondaryButton: string;
  }
  
  export interface PartnerPlatformData {
    title: string;
    hero: HeroSection;
    sections: ContentSection[];
    integrations: Integration[];
    metrics: Metric[];
    benefits: Benefit[];
  }
  
  export const partnerPlatformData: PartnerPlatformData = {
    title: 'partnerPlatform-title',
    hero: {
      title: 'partnerPlatform-hero-title',
      subtitle: 'partnerPlatform-hero-subtitle',
      primaryButton: 'partnerPlatform-hero-primaryButton',
      secondaryButton: 'partnerPlatform-hero-secondaryButton'
    },
    metrics: [
      {
        value: '100+',
        label: 'partnerPlatform-metrics-countries',
        description: 'partnerPlatform-metrics-countries-description'
      },
      {
        value: '500+',
        label: 'partnerPlatform-metrics-partners',
        description: 'partnerPlatform-metrics-partners-description'
      },
      {
        value: '10M+',
        label: 'partnerPlatform-metrics-sims',
        description: 'partnerPlatform-metrics-sims-description'
      },
      {
        value: '99.9%',
        label: 'partnerPlatform-metrics-uptime',
        description: 'partnerPlatform-metrics-uptime-description'
      }
    ],
    sections: [
      {
        id: '1',
        title: 'partnerPlatform-overview-title',
        type: 'text',
        content: 'partnerPlatform-overview-content'
      },
      {
        id: '2',
        title: 'partnerPlatform-features-title',
        type: 'features',
        content: 'partnerPlatform-features-intro',
        items: [
          {
            icon: '⚡',
            title: 'partnerPlatform-feature-api-title',
            description: 'partnerPlatform-feature-api-description'
          },
          {
            icon: '📊',
            title: 'partnerPlatform-feature-analytics-title',
            description: 'partnerPlatform-feature-analytics-description'
          },
          {
            icon: '🔒',
            title: 'partnerPlatform-feature-security-title',
            description: 'partnerPlatform-feature-security-description'
          },
          {
            icon: '🌐',
            title: 'partnerPlatform-feature-global-title',
            description: 'partnerPlatform-feature-global-description'
          },
          {
            icon: '💳',
            title: 'partnerPlatform-feature-billing-title',
            description: 'partnerPlatform-feature-billing-description'
          },
          {
            icon: '🛠️',
            title: 'partnerPlatform-feature-tools-title',
            description: 'partnerPlatform-feature-tools-description'
          }
        ]
      },
      {
        id: '3',
        title: 'partnerPlatform-benefits-title',
        type: 'benefits',
        content: 'partnerPlatform-benefits-intro'
      },
      {
        id: '4',
        title: 'partnerPlatform-integrations-title',
        type: 'integrations',
        content: 'partnerPlatform-integrations-description'
      },
      {
        id: '5',
        title: 'partnerPlatform-getstarted-title',
        type: 'cta',
        content: 'partnerPlatform-getstarted-content',
        buttonText: 'partnerPlatform-getstarted-button'
      }
    ],
    integrations: [
      { name: 'Shopify', logo: '/images/integrations/shopify.svg' },
      { name: 'WooCommerce', logo: '/images/integrations/woocommerce.svg' },
      { name: 'Stripe', logo: '/images/integrations/stripe.svg' },
      { name: 'PayPal', logo: '/images/integrations/paypal.svg' },
      { name: 'Zapier', logo: '/images/integrations/zapier.svg' },
      { name: 'Google Analytics', logo: '/images/integrations/google-analytics.svg' }
    ],
    benefits: [
      {
        icon: '💰',
        title: 'partnerPlatform-benefit-revenue-title',
        description: 'partnerPlatform-benefit-revenue-description'
      },
      {
        icon: '📈',
        title: 'partnerPlatform-benefit-growth-title',
        description: 'partnerPlatform-benefit-growth-description'
      },
      {
        icon: '🛡️',
        title: 'partnerPlatform-benefit-support-title',
        description: 'partnerPlatform-benefit-support-description'
      },
      {
        icon: '🚀',
        title: 'partnerPlatform-benefit-launch-title',
        description: 'partnerPlatform-benefit-launch-description'
      },
      {
        icon: '📚',
        title: 'partnerPlatform-benefit-resources-title',
        description: 'partnerPlatform-benefit-resources-description'
      },
      {
        icon: '🌍',
        title: 'partnerPlatform-benefit-network-title',
        description: 'partnerPlatform-benefit-network-description'
      }
    ]
  };