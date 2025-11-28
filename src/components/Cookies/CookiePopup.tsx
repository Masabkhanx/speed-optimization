import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';

const COOKIE_CONSENT_KEY = 'cookie_consent';

const CookiePopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [consentSettings, setConsentSettings] = useState({
    strictlyNecessary: true, // Always active
    performanceAnalytics: true,
    targetedAdvertising: false
  });
  const { t } = useTranslation('common');

  /*useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) setIsOpen(true);
    
    // Load saved preferences if they exist
    const savedPreferences = localStorage.getItem('cookie_preferences');
    if (savedPreferences) {
      setConsentSettings(JSON.parse(savedPreferences));
    }
  }, []);*/
useEffect(() => {
  const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
  const savedPreferences = localStorage.getItem('cookie_preferences');

  if (savedPreferences) {
    setConsentSettings(JSON.parse(savedPreferences));
  }

  if (!consent) {
    // delay popup to allow main page LCP to paint first
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 2500);
    return () => clearTimeout(timer);
  }
}, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    // Accept all cookies when clicking accept all
    setConsentSettings({
      strictlyNecessary: true,
      performanceAnalytics: true,
      targetedAdvertising: true
    });
    setIsOpen(false);
  };

  const handleDecline = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'declined');
    // Only keep strictly necessary cookies when declining
    setConsentSettings({
      strictlyNecessary: true,
      performanceAnalytics: false,
      targetedAdvertising: false
    });
    setIsOpen(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'customized');
    localStorage.setItem('cookie_preferences', JSON.stringify(consentSettings));
    setIsOpen(false);
    setShowPreferences(false);
  };

  const togglePreferenceCenter = () => {
    setShowPreferences(!showPreferences);
  };

  const handlePreferenceChange = (key: keyof typeof consentSettings) => {
    setConsentSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Main Cookie Popup */}
     <div
  className="cookiesSetPopup fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md sm:bottom-16 sm:right-6 sm:left-auto bg-white rounded-t-xl sm:rounded-xl shadow-lg border border-gray-200 p-5 text-gray-900 transition-transform duration-300 ease-out"
  role="dialog"
  aria-live="polite"
>
  <h2 className="text-lg font-bold mb-2">{t('cookie.title')}</h2>
  <p className="text-sm text-gray-700 leading-relaxed">{t('cookie.description')}</p>

  <div className="mt-4 flex flex-col sm:flex-row sm:justify-end gap-2">
    <button
      onClick={handleAccept}
      className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 px-4 rounded transition-colors"
    >
      {t('cookie.accept')}
    </button>

    <button
      onClick={handleDecline}
      className="w-full sm:w-auto border border-gray-300 text-sm text-gray-800 font-semibold py-2 px-4 rounded hover:bg-gray-50 transition-colors"
    >
      {t('cookie.decline')}
    </button>

    <button
      onClick={togglePreferenceCenter}
      className="w-full sm:w-auto border border-gray-300 text-sm text-gray-800 font-semibold py-2 px-4 rounded hover:bg-gray-50 transition-colors"
    >
      {t('cookie.customize')}
    </button>
  </div>
</div>


      {/* Privacy Preferences Center - slides in from right */}
      {showPreferences && (
  <div className="fixed inset-0 z-50 overflow-hidden" dir={t('direction', { ns: 'common' })}>
    <div className="absolute inset-0 bg-black bg-opacity-30" onClick={togglePreferenceCenter}></div>
    <div className="absolute inset-y-0 right-0 max-w-full flex">
      <div className="relative w-screen max-w-md">
        <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
          <div className="p-6">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold">{t('privacy.title')}</h2>
              <button
                onClick={togglePreferenceCenter}
                className="text-gray-400 hover:text-gray-500"
              >
                <span className="sr-only">{t('privacy.close')}</span>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-600">
              {t('privacy.description')}
            </p>

            <div className="mt-6">
              <h3 className="font-medium">{t('privacy.manage_consent')}</h3>

              <div className="mt-4 space-y-6">
                {/* Strictly Necessary - always active */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{t('privacy.strictly_necessary')}</h4>
                    <p className="text-xs text-gray-500">{t('privacy.always_active')}</p>
                  </div>
                  <span className="text-gray-400">✓</span>
                </div>

                {/* Performance and Analytics */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{t('privacy.performance')}</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {t('privacy.performance_description')}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentSettings.performanceAnalytics}
                      onChange={() => handlePreferenceChange('performanceAnalytics')}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  </label>
                </div>

                {/* Targeted Advertising */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{t('privacy.targeted_ads')}</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {t('privacy.targeted_ads_description')}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentSettings.targetedAdvertising}
                      onChange={() => handlePreferenceChange('targetedAdvertising')}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  </label>
                </div>
              </div>

              <div className="mt-8">
                <button
                  onClick={handleSavePreferences}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded"
                >
                  {t('privacy.save_preferences')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
    </>
  );
};

export default CookiePopup;