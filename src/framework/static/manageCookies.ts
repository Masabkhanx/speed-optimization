interface CookieInfo {
    name: string;
    purpose: string;
    duration: string;
    provider?: string;
  }
  
  interface CookieCategory {
    id: string;
    title: string;
    description: string;
    required: boolean;
    cookies?: CookieInfo[];
  }
  
  export interface ManageCookiesData {
    title: string;
    description: string;
    categories: CookieCategory[];
    buttons: {
      save: string;
      acceptAll: string;
      rejectAll: string;
      learnMore: string;
    };
    messages: {
      saved: string;
      currentSettings: string;
      enabled: string;
      disabled: string;
    };
  }
  
  export const manageCookiesData: ManageCookiesData = {
    title: 'cookies-manage-title',
    description: 'cookies-manage-description',
    categories: [
      {
        id: 'necessary',
        title: 'cookies-necessary-title',
        description: 'cookies-necessary-description',
        required: true,
        cookies: [
          {
            name: 'session_cookie',
            purpose: 'cookies-necessary-session-purpose',
            duration: 'cookies-duration-session'
          },
          {
            name: 'consent_cookie',
            purpose: 'cookies-necessary-consent-purpose',
            duration: 'cookies-duration-1year'
          }
        ]
      },
      {
        id: 'functional',
        title: 'cookies-functional-title',
        description: 'cookies-functional-description',
        required: false,
        cookies: [
          {
            name: 'preferences_cookie',
            purpose: 'cookies-functional-preferences-purpose',
            duration: 'cookies-duration-1year'
          }
        ]
      },
      {
        id: 'analytics',
        title: 'cookies-analytics-title',
        description: 'cookies-analytics-description',
        required: false,
        cookies: [
          {
            name: '_ga',
            purpose: 'cookies-analytics-ga-purpose',
            duration: 'cookies-duration-2years'
          },
          {
            name: '_gid',
            purpose: 'cookies-analytics-gid-purpose',
            duration: 'cookies-duration-24hours'
          }
        ]
      },
      {
        id: 'marketing',
        title: 'cookies-marketing-title',
        description: 'cookies-marketing-description',
        required: false,
        cookies: [
          {
            name: '_fbp',
            purpose: 'cookies-marketing-fbp-purpose',
            duration: 'cookies-duration-3months'
          }
        ]
      }
    ],
    buttons: {
      save: 'cookies-save-preferences',
      acceptAll: 'cookies-accept-all',
      rejectAll: 'cookies-reject-all',
      learnMore: 'cookies-learn-more'
    },
    messages: {
      saved: 'cookies-preferences-saved',
      currentSettings: 'cookies-current-settings',
      enabled: 'cookies-enabled',
      disabled: 'cookies-disabled'
    }
  };