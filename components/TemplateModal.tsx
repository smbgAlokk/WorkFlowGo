
import React, { useState, useEffect } from 'react';
import { X, Info, Globe } from 'lucide-react';
import { NotificationTemplate, NotificationEventType, NotificationChannel, UserService, Language } from '../services/mockDatabase';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (template: Omit<NotificationTemplate, 'id' | 'active'>) => Promise<void>;
  initialData?: NotificationTemplate | null;
}

const TemplateModal: React.FC<TemplateModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  // Basic Fields
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState<NotificationEventType>('On Submit');
  const [channel, setChannel] = useState<NotificationChannel>('Email');
  
  // Content State (Default + Translations)
  const [defaultSubject, setDefaultSubject] = useState('');
  const [defaultBody, setDefaultBody] = useState('');
  const [translations, setTranslations] = useState<Record<string, { subject?: string, body: string }>>({});
  
  // Language State
  const [languages, setLanguages] = useState<Language[]>([]);
  const [currentLang, setCurrentLang] = useState('en'); // 'en' is default

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    UserService.getLanguages().then(setLanguages);
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name);
        setEventType(initialData.eventType);
        setChannel(initialData.channel);
        setDefaultSubject(initialData.subject || '');
        setDefaultBody(initialData.body);
        setTranslations(initialData.translations || {});
      } else {
        setName('');
        setEventType('On Submit');
        setChannel('Email');
        setDefaultSubject('');
        setDefaultBody('');
        setTranslations({});
      }
      setCurrentLang('en');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleContentChange = (field: 'subject' | 'body', value: string) => {
      if (currentLang === 'en') {
          if (field === 'subject') setDefaultSubject(value);
          else setDefaultBody(value);
      } else {
          setTranslations(prev => ({
              ...prev,
              [currentLang]: {
                  ...prev[currentLang],
                  [field]: value
              }
          }));
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Clean up translations if necessary
      const dataToSave: Omit<NotificationTemplate, 'id' | 'active'> = {
        name,
        eventType,
        channel,
        subject: channel === 'WhatsApp' ? undefined : defaultSubject,
        body: defaultBody,
        translations
      };
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error('Failed to save template', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Determine current display values
  const currentSubject = currentLang === 'en' ? defaultSubject : (translations[currentLang]?.subject || '');
  const currentBody = currentLang === 'en' ? defaultBody : (translations[currentLang]?.body || '');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          <div className="absolute top-0 right-0 pt-4 pr-4">
            <button
              type="button"
              className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          
          <div className="sm:flex sm:items-start">
            <div className="mt-3 text-center sm:mt-0 sm:ml-0 sm:text-left w-full">
              <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {initialData ? 'Edit Template' : 'Create Notification Template'}
              </h3>
              <div className="mt-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  {/* Global Settings (Shared across languages) */}
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Template Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                          placeholder="e.g. Approval Request Email"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Event Type</label>
                            <select
                                value={eventType}
                                onChange={(e) => setEventType(e.target.value as NotificationEventType)}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            >
                                <option value="On Submit">On Submit</option>
                                <option value="On Approve">On Approve</option>
                                <option value="On Reject">On Reject</option>
                                <option value="On Clarify">On Clarify</option>
                                <option value="Reminder">Reminder</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Channel</label>
                            <select
                                value={channel}
                                onChange={(e) => setChannel(e.target.value as NotificationChannel)}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            >
                                <option value="Email">Email</option>
                                <option value="WhatsApp">WhatsApp</option>
                            </select>
                        </div>
                      </div>
                  </div>

                  {/* Language & Content Section */}
                  <div>
                      <div className="flex justify-between items-end mb-2">
                           <label className="block text-sm font-medium text-gray-700">Message Content</label>
                           <div className="flex items-center">
                               <Globe className="w-4 h-4 text-gray-400 mr-2" />
                               <select
                                  value={currentLang}
                                  onChange={(e) => setCurrentLang(e.target.value)}
                                  className="block w-32 bg-white border border-gray-300 text-gray-700 py-1 px-2 rounded-md text-xs focus:outline-none focus:ring-brand-red focus:border-brand-red"
                               >
                                  {languages.map(lang => (
                                      <option key={lang.code} value={lang.code}>
                                          {lang.name} {lang.code === 'en' ? '(Default)' : ''}
                                      </option>
                                  ))}
                               </select>
                           </div>
                      </div>

                      <div className={`p-4 rounded-lg border ${currentLang === 'en' ? 'border-gray-300' : 'border-blue-300 bg-blue-50'}`}>
                          {channel === 'Email' && (
                            <div className="mb-4">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Subject Line {currentLang !== 'en' && `(${currentLang.toUpperCase()})`}</label>
                                <input
                                type="text"
                                required={currentLang === 'en'}
                                value={currentSubject}
                                onChange={(e) => handleContentChange('subject', e.target.value)}
                                className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                placeholder={currentLang === 'en' ? "e.g. Action Required" : `Enter subject translation for ${currentLang}...`}
                                />
                            </div>
                          )}

                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Message Body {currentLang !== 'en' && `(${currentLang.toUpperCase()})`}</label>
                            <textarea
                              rows={6}
                              required={currentLang === 'en'}
                              value={currentBody}
                              onChange={(e) => handleContentChange('body', e.target.value)}
                              className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm font-mono"
                              placeholder={currentLang === 'en' ? "Enter message..." : `Enter body translation for ${currentLang}...`}
                            />
                          </div>
                      </div>
                  </div>
                  
                  {/* Placeholders Info */}
                  <div className="bg-blue-50 p-3 rounded-md flex items-start">
                        <Info className="w-5 h-5 text-blue-400 mr-2 flex-shrink-0" />
                        <div className="text-xs text-blue-700">
                            <span className="font-semibold block mb-1">Available Placeholders:</span>
                            {'{requester_name}'}, {'{approver_name}'}, {'{workflow_name}'}, {'{request_id}'}, {'{status}'}
                        </div>
                  </div>

                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-brand-red text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                    >
                      {isSubmitting ? 'Saving...' : 'Save Template'}
                    </button>
                    <button
                      type="button"
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red sm:mt-0 sm:w-auto sm:text-sm"
                      onClick={onClose}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateModal;
