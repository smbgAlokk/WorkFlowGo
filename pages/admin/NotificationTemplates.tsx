import React, { useEffect, useState } from 'react';
import { UserService, NotificationTemplate } from '../../services/mockDatabase';
import TemplateModal from '../../components/TemplateModal';
import { Plus, Edit2, Ban, CheckCircle, Search, ArrowLeft, Mail, MessageCircle, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotificationTemplates: React.FC = () => {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<NotificationTemplate | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const data = await UserService.getNotificationTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleAdd = () => {
    setCurrentTemplate(null);
    setIsModalOpen(true);
  };

  const handleEdit = (template: NotificationTemplate) => {
    setCurrentTemplate(template);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (template: NotificationTemplate) => {
    try {
        await UserService.toggleTemplateStatus(template.id);
        fetchTemplates();
    } catch (error) {
        console.error('Error toggling template status:', error);
    }
  };

  const handleDelete = async (template: NotificationTemplate) => {
    if (confirm(`Are you sure you want to delete "${template.name}"? This cannot be undone.`)) {
        try {
            await UserService.deleteNotificationTemplate(template.id);
            fetchTemplates();
        } catch (error) {
            console.error('Error deleting template:', error);
        }
    }
  };

  const handleSave = async (formData: Omit<NotificationTemplate, 'id' | 'active'>) => {
    try {
      if (currentTemplate) {
        await UserService.updateNotificationTemplate(currentTemplate.id, formData);
      } else {
        await UserService.createNotificationTemplate(formData);
      }
      fetchTemplates();
    } catch (error) {
      console.error('Error saving template:', error);
      throw error;
    }
  };

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.eventType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
             <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                <ArrowLeft className="w-5 h-5" />
             </Link>
             <div>
                <h2 className="text-2xl font-bold text-brand-black">Notification Templates</h2>
                <p className="text-sm text-gray-500">Manage email and WhatsApp notifications for system events.</p>
             </div>
        </div>
        <button
          onClick={handleAdd}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-red hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Template
        </button>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="relative rounded-md shadow-sm max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  type="text"
                  className="focus:ring-brand-red focus:border-brand-red block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>

        {isLoading ? (
          <div className="p-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Template Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Channel</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTemplates.map((template) => (
                  <tr key={template.id} className={!template.active ? 'bg-gray-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{template.name}</div>
                        {template.channel === 'Email' && template.subject && (
                            <div className="text-xs text-gray-500 truncate max-w-xs">{template.subject}</div>
                        )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                         <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                            {template.eventType}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-500">
                            {template.channel === 'Email' ? (
                                <>
                                    <Mail className="w-4 h-4 mr-1.5 text-blue-500" />
                                    Email
                                </>
                            ) : (
                                <>
                                    <MessageCircle className="w-4 h-4 mr-1.5 text-green-500" />
                                    WhatsApp
                                </>
                            )}
                        </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {template.active ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEdit(template)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                        title="Edit Template"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(template)}
                        className={`mr-4 ${template.active ? 'text-gray-500 hover:text-gray-700' : 'text-green-600 hover:text-green-900'}`}
                        title={template.active ? "Deactivate" : "Activate"}
                      >
                        {template.active ? <Ban className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                      </button>
                      <button
                        onClick={() => handleDelete(template)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredTemplates.length === 0 && (
                    <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                            No templates found.
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TemplateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={currentTemplate}
      />
    </div>
  );
};

export default NotificationTemplates;