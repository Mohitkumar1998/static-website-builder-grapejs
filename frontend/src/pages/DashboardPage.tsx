// src/pages/DashboardPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getProjects } from '../api/projectService';
import type { Project } from '../types';
import CreateProjectModal from '../components/CreateProjectModal'; // Import the modal

const DashboardPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false); // State to control the modal

  const fetchProjects = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedProjects = await getProjects();
      setProjects(fetchedProjects);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch projects.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleProjectCreated = (newProject: Project) => {
    // Option 1: Add to local state for instant feedback
    setProjects(prevProjects => [newProject, ...prevProjects]);
    // Option 2: Or just refetch the whole list
    // fetchProjects();
    setIsModalOpen(false); // Close the modal
  };

  return (
    <>
      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onProjectCreated={handleProjectCreated}
      />
      <div>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          {user?.role === 'ADMIN' && (
            <button
              onClick={() => setIsModalOpen(true)} // Open the modal on click
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-300"
            >
              + Create Project
            </button>
          )}
        </div>
        
        {/* The project list JSX remains the same */}
        <div className="bg-white shadow rounded-lg p-4">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Your Projects</h2>
          {isLoading && <p>Loading projects...</p>}
          {error && <p className="text-red-500">{error}</p>}
          {!isLoading && !error && (
            <div className="space-y-4">
              {projects.length > 0 ? (
                projects.map((project) => (
                  <div key={project.id} className="flex justify-between items-center p-4 border rounded-md hover:bg-gray-50">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{project.name}</h3>
                      <p className="text-sm text-gray-600">{project.description || 'No description'}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Last updated: {new Date(project.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Link
                      to={`/editor/${project.id}`}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded transition duration-300"
                    >
                      Open Editor
                    </Link>
                  </div>
                ))
              ) : (
                <p>No projects found. Create one to get started!</p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DashboardPage;