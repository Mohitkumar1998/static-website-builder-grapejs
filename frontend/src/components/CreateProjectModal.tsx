// src/components/CreateProjectModal.tsx
import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import { projectTemplates } from '../templates';
import { getUsers } from '../api/userService';
import { createProject, type CreateProjectDto } from '../api/projectService';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated: (newProject: any) => void;
}

const CreateProjectModal = ({ isOpen, onClose, onProjectCreated }: CreateProjectModalProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [templateId, setTemplateId] = useState(projectTemplates[0].id);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedCollaborators, setSelectedCollaborators] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch users when the modal is opened
    if (isOpen) {
      const fetchUsers = async () => {
        try {
          const users = await getUsers();
          setAllUsers(users.filter(u => u.role === 'COLLABORATOR'));
        } catch (err) {
          console.error("Failed to fetch users", err);
        }
      };
      fetchUsers();
    }
  }, [isOpen]);

  const handleCollaboratorChange = (userId: string) => {
    setSelectedCollaborators(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const selectedTemplate = projectTemplates.find(t => t.id === templateId);
    if (!selectedTemplate) {
        setError("Invalid template selected.");
        setIsLoading(false);
        return;
    }

    const projectData: CreateProjectDto = {
        name,
        description,
        collaboratorIds: selectedCollaborators,
        contentHtml: selectedTemplate.data.contentHtml,
        contentCss: selectedTemplate.data.contentCss,
        contentJson: selectedTemplate.data.contentJson,
    };

    try {
        const newProject = await createProject(projectData);
        onProjectCreated(newProject);
        // Reset form on success
        setName('');
        setDescription('');
        setSelectedCollaborators([]);
        setTemplateId(projectTemplates[0].id);
    } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to create project.');
    } finally {
        setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-4">Create New Project</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="text-red-500 bg-red-100 p-2 rounded mb-4">{error}</p>}
          
          {/* Project Name and Description */}
          <div className="mb-4">
            <label className="block text-gray-700">Project Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full p-2 border rounded" />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2 border rounded" />
          </div>

          {/* Template Selection */}
          <div className="mb-4">
            <label className="block text-gray-700">Start from a Template</label>
            <select value={templateId} onChange={e => setTemplateId(e.target.value)} className="w-full p-2 border rounded bg-white">
                {projectTemplates.map(template => (
                    <option key={template.id} value={template.id}>{template.name}</option>
                ))}
            </select>
          </div>

          {/* Collaborator Selection */}
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Assign Collaborators</label>
            <div className="max-h-40 overflow-y-auto border rounded p-2">
                {allUsers.map(user => (
                    <div key={user.id} className="flex items-center">
                        <input type="checkbox" id={`user-${user.id}`} checked={selectedCollaborators.includes(user.id)} onChange={() => handleCollaboratorChange(user.id)} className="mr-2" />
                        <label htmlFor={`user-${user.id}`}>{user.email}</label>
                    </div>
                ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4">
            <button type="button" onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded">Cancel</button>
            <button type="submit" disabled={isLoading} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-blue-300">
              {isLoading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;