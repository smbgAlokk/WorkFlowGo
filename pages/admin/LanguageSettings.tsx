import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Globe, Upload, CheckCircle, AlertCircle, Plus, ToggleLeft, ToggleRight, FileJson } from 'lucide-react';
import { UserService, Language, TranslationData } from '../../services/mockDatabase';

const LanguageSettings: React.FC = () => {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [selectedLang, setSelectedLang] = useState<Language | null>(null);
  const [translations, setTranslations] = useState<TranslationData>({ fields: {}, templates: {} });
  const [activeTab, setActiveTab] = useState<'fields' | 'templates'>('fields');
  const [jsonContent, setJsonContent] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newLangCode, setNewLangCode] = useState('');
  const [newLangName, setNewLangName] = useState('');
  
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    fetchLanguages();
  }, []);

  useEffect(() => {
      if (selectedLang) {
          fetchTranslations(selectedLang.code);
      }
  }, [selectedLang]);

  useEffect(() => {
      // Update JSON content when tab or translations change
      if (activeTab === 'fields') {
          setJsonContent(JSON.stringify(translations.fields, null, 4));
      } else {
          setJsonContent(JSON.stringify(translations.templates, null, 4));
      }
  }, [activeTab, translations]);

  const fetchLanguages = async () => {
    try {
      const data = await UserService.getLanguages();
      setLanguages(data);
      if (!selectedLang && data.length > 0) {
          setSelectedLang(data[0]);
      }
    } catch (error) {
      console.error('Error fetching languages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTranslations = async (code: string) => {
      try {
          const data = await UserService.getTranslations(code);
          setTranslations(data);
      } catch (error) {
          console.error('Error fetching translations', error);
      }
  };

  const handleAddLanguage = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newLangCode || !newLangName) return;
      try {
          await UserService.addLanguage({ code: newLangCode, name: newLangName, active: true });
          setNewLangCode('');
          setNewLangName('');
          setIsAdding(false);
          fetchLanguages();
          showNotification('Language added successfully', 'success');
      } catch (error) {
          showNotification('Failed to add language', 'error');
      }
  };

  const handleToggleStatus = async (code: string) => {
      try {
          await UserService.toggleLanguage(code);
          fetchLanguages();
      } catch (error) {
          console.error(error);
      }
  };

  const handleSaveTranslations = async () => {
      if (!selectedLang) return;
      setIsSaving(true);
      try {
          const parsed = JSON.parse(jsonContent);
          const newData = { ...translations };
          
          if (activeTab === 'fields') {
              newData.fields = parsed;
          } else {
              newData.templates = parsed;
          }

          await UserService.saveTranslations(selectedLang.code, newData);
          setTranslations(newData);
          showNotification('Translations saved successfully!', 'success');
      } catch (error) {
          showNotification('Invalid JSON format. Check syntax.', 'error');
      } finally {
          setIsSaving(false);
      }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const text = event.target?.result as string;
              // Validate JSON
              JSON.parse(text); 
              setJsonContent(text);
              showNotification('File loaded. Click Save to apply.', 'success');
          } catch (err) {
              showNotification('Invalid JSON file.', 'error');
          }
      };
      reader.readAsText(file);
      // Reset input
      e.target.value = ''; 
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
      setNotification({ message, type });
      setTimeout(() => setNotification(null), 3000);
  };

  if (isLoading) {
    return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
       {/* Notification Toast */}
       {notification && (
            <div className={`fixed top-20 right-4 px-4 py-3 rounded shadow-lg z-50 text-white flex items-center ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
                {notification.type === 'success' ? <CheckCircle className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
                {notification.message}
            </div>
       )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div className="flex items-center gap-4">
             <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                <ArrowLeft className="w-5 h-5" />
             </Link>
             <div>
                <h2 className="text-2xl font-bold text-brand-black flex items-center gap-2">
                    <Globe className="w-6 h-6 text-brand-black" />
                    Language Settings
                </h2>
                <p className="text-sm text-gray-500">Manage localization and translation overrides.</p>
             </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar: Languages List */}
          <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200 lg:col-span-1 h-fit">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="font-medium text-gray-900">Languages</h3>
                  <button onClick={() => setIsAdding(!isAdding)} className="text-brand-red hover:bg-red-50 p-1 rounded">
                      <Plus className="w-5 h-5" />
                  </button>
              </div>
              
              {isAdding && (
                  <form onSubmit={handleAddLanguage} className="p-3 bg-gray-50 border-b border-gray-200 space-y-2">
                      <input 
                        className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-brand-red focus:border-brand-red" 
                        placeholder="Name (e.g. French)"
                        value={newLangName}
                        onChange={e => setNewLangName(e.target.value)}
                        required
                      />
                      <input 
                        className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-brand-red focus:border-brand-red" 
                        placeholder="Code (e.g. fr)"
                        value={newLangCode}
                        onChange={e => setNewLangCode(e.target.value)}
                        required
                        maxLength={5}
                      />
                      <div className="flex gap-2">
                          <button type="submit" className="flex-1 bg-brand-red text-white text-xs py-1 rounded">Add</button>
                          <button type="button" onClick={() => setIsAdding(false)} className="flex-1 bg-gray-200 text-gray-700 text-xs py-1 rounded">Cancel</button>
                      </div>
                  </form>
              )}

              <ul className="divide-y divide-gray-200 max-h-[500px] overflow-y-auto">
                  {languages.map(lang => (
                      <li 
                        key={lang.code} 
                        className={`hover:bg-gray-50 cursor-pointer transition-colors ${selectedLang?.code === lang.code ? 'bg-red-50 border-l-4 border-brand-red' : 'border-l-4 border-transparent'}`}
                        onClick={() => setSelectedLang(lang)}
                      >
                          <div className="px-4 py-3 flex items-center justify-between">
                              <div>
                                  <p className={`text-sm font-medium ${selectedLang?.code === lang.code ? 'text-brand-red' : 'text-gray-900'}`}>{lang.name}</p>
                                  <p className="text-xs text-gray-500">{lang.code.toUpperCase()}</p>
                              </div>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleToggleStatus(lang.code); }}
                                className={`text-gray-400 hover:text-gray-600 focus:outline-none`}
                                title={lang.active ? "Deactivate" : "Activate"}
                              >
                                  {lang.active ? <ToggleRight className="w-8 h-8 text-green-500" /> : <ToggleLeft className="w-8 h-8" />}
                              </button>
                          </div>
                      </li>
                  ))}
              </ul>
          </div>

          {/* Main Area: Editor */}
          <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200 lg:col-span-3">
              {selectedLang ? (
                  <>
                      {/* Tabs */}
                      <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
                            <button
                                onClick={() => setActiveTab('fields')}
                                className={`${
                                activeTab === 'fields'
                                    ? 'border-brand-red text-brand-red'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                Field Labels
                            </button>
                            <button
                                onClick={() => setActiveTab('templates')}
                                className={`${
                                activeTab === 'templates'
                                    ? 'border-brand-red text-brand-red'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                Notification Templates
                            </button>
                        </nav>
                      </div>

                      {/* Toolbar */}
                      <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center flex-wrap gap-2">
                          <div className="text-sm text-gray-600">
                             Editing <span className="font-bold">{selectedLang.name}</span> translations for <span className="font-bold">{activeTab === 'fields' ? 'Form Fields' : 'Notifications'}</span>.
                          </div>
                          <div className="flex gap-2">
                                <label className="cursor-pointer inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                                    <Upload className="w-4 h-4 mr-2 text-gray-500" />
                                    Upload JSON
                                    <input type="file" className="hidden" accept=".json" onChange={handleFileUpload} />
                                </label>
                          </div>
                      </div>

                      {/* Editor */}
                      <div className="p-6">
                          <div className="mb-2 flex items-center justify-between">
                              <label className="block text-sm font-medium text-gray-700">Translation JSON</label>
                              <span className="text-xs text-gray-400">Map keys to translated strings</span>
                          </div>
                          <div className="relative rounded-md shadow-sm">
                              <textarea
                                rows={15}
                                className="font-mono text-sm block w-full border-gray-300 rounded-md focus:ring-brand-red focus:border-brand-red bg-gray-50"
                                value={jsonContent}
                                onChange={(e) => setJsonContent(e.target.value)}
                                spellCheck={false}
                              />
                              <div className="absolute top-2 right-2">
                                  <FileJson className="w-5 h-5 text-gray-300" />
                              </div>
                          </div>
                          
                          <div className="mt-6 flex justify-end">
                              <button
                                onClick={handleSaveTranslations}
                                disabled={isSaving}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-red hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red disabled:opacity-50"
                              >
                                  <Save className="w-4 h-4 mr-2" />
                                  {isSaving ? 'Saving...' : 'Save Translations'}
                              </button>
                          </div>
                      </div>
                  </>
              ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                      <Globe className="w-12 h-12 mb-2 text-gray-300" />
                      <p>Select a language from the list to start editing.</p>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

export default LanguageSettings;