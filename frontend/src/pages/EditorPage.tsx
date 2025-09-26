// src/pages/EditorPage.tsx
import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import grapesjs from 'grapesjs';
import type { Editor } from 'grapesjs';
import gjsPresetWebpage from 'grapesjs-preset-webpage';
import { getProjectById, saveProjectLatest, createProjectVersion } from '../api/projectService';
import type { Project } from '../types';
import gjsBlocksBasic from 'grapesjs-blocks-basic';
import gjsPluginForms from 'grapesjs-plugin-forms';
import gjsNavbar from 'grapesjs-navbar';
import gjsCustomCode from 'grapesjs-custom-code';
import gjsPages from 'grapesjs-pages';
import gjsExport from 'grapesjs-plugin-export';


const EditorPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const editorInstance = useRef<Editor | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) {
      setError('No project ID provided.');
      setIsLoading(false);
      return;
    }

    const fetchProjectData = async () => {
      try {
        setIsLoading(true);
        const data = await getProjectById(projectId);
        setProject(data);
      } catch (err: any) {
        console.error('Failed to fetch project data:', err);
        setError(err.message || 'Failed to load project.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId]);

  useEffect(() => {
    // If we are loading, or there's no project data, or the editor is already running, do nothing.
    if (isLoading || !project || !editorContainerRef.current) {
      return;
    }

    // Initialize GrapesJS
    const editor = grapesjs.init({
      container: editorContainerRef.current,
      components: project.contentHtml || '',
      style: project.contentCss || '',
      height: 'calc(100vh - 120px)',
      width: 'auto',
      storageManager: false,
      plugins: [
        gjsPresetWebpage,
        gjsBlocksBasic,
        gjsPluginForms,
        gjsNavbar,
        gjsCustomCode,
        gjsPages,
        gjsExport,
      ],
      pluginsOpts: {
          'gjs-preset-webpage': {},
          'grapesjs-blocks-basic': {
            flexGrid: true, // Enable the modern flexbox grid system
          },
          'grapesjs-navbar': {
            // Options for the navbar plugin
          },
          'grapesjs-plugin-forms': {
            // Options for the forms plugin
          },
          'grapesjs-custom-code': {
            // Options for the custom code plugin
          },
          'grapesjs-pages': {
            // Options for the pages plugin
          },
          'grapesjs-plugin-export': {
            // Options for the export plugin
          },
      },
    });

    editorInstance.current = editor;

    // Cleanup: This function is returned and will be called when the component unmounts.
    return () => {
      if (editor) {
        editor.destroy();
        editorInstance.current = null;
      }
    };
    // This effect depends on `isLoading` and `project`.
    // It will fire when isLoading becomes false AND project is populated.
  }, [isLoading, project]);

  
  const handleSave = async () => {
    if (!editorInstance.current || !projectId) return;
    setIsSaving(true);
    try {
        const content = {
            contentHtml: editorInstance.current.getHtml(),
            contentCss: editorInstance.current.getCss() || "",
            contentJson: JSON.stringify(editorInstance.current.getComponents()),
        };
        await saveProjectLatest(projectId, content);
        alert('Project saved successfully!');
    } catch (error) {
        console.error("Failed to save project", error);
        alert('Error saving project.');
    } finally {
        setIsSaving(false);
    }
  };

  const handleSaveVersion = async () => {
    if (!editorInstance.current || !projectId) return;
    const versionName = prompt("Enter a name for this version:");
    if (!versionName) return;

    await handleSave(); // Ensure latest changes are saved first
    setIsSaving(true);
    try {
        await createProjectVersion(projectId, versionName);
        alert(`Version '${versionName}' created!`);
    } catch (error) {
        console.error("Failed to create version", error);
        alert('Error creating version.');
    } finally {
        setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="p-4">Loading Editor...</div>;
  }
  if (error) {
    return <div className="p-4 text-red-500">Error: {error}</div>;
  }

  return (
    <div>
      <div className="bg-gray-100 p-4 border-b flex justify-between items-center">
        <div>
          <Link to="/dashboard" className="text-blue-500 hover:underline">&larr; Back to Dashboard</Link>
          <h1 className="text-xl font-bold ml-4 inline-block">{project?.name}</h1>
        </div>
        <div className="flex gap-4">
          <button onClick={handleSave} disabled={isSaving} className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:bg-green-300">
            {isSaving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={handleSaveVersion} disabled={isSaving} className="bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded disabled:bg-purple-300">
            Save as Version
          </button>
        </div>
      </div>
      <div ref={editorContainerRef} />
    </div>
  );
};

export default EditorPage;