import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';


import Layout from '@/components/EditorComponents/Layout';
import { FileSystemNode } from '@/components/EditorComponents/EditorTypes';
import { treeToFileSystem } from '@/components/Editor/file-and-folder-system/folder-to-tree';


const EditorLayout = () => {
  const PROJECT_URL = import.meta.env.VITE_PROJECT_URL;
  const { projectId } = useParams<{ projectId: string }>();
  const [tree, setTree] = useState<FileSystemNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectLang, setProjectLang] = useState('');

  
  useEffect(() => {
    async function fetchFiles() {
      setLoading(true);
      try {
        const res = await axios.get(`${PROJECT_URL}/${projectId}/files`);
        console.log("Res Data is: ", res);
        setProjectName(res.data?.projectName);
        setProjectLang(res.data?.projectLanguage);
        const transformedTree = treeToFileSystem(res.data.tree);
        setTree(transformedTree);
      } catch (error) {
        toast.error("Failed to fetch files:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchFiles();
  }, [projectId, PROJECT_URL])

  if (loading) return <div className="text-white">Loading...</div>;
  return <Layout initialTree={tree} projectName={projectName} projectLanguage={projectLang} />;
};

export default EditorLayout;
