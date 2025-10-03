import axios from "axios";

const PROJECT_URL = import.meta.env.VITE_PROJECT_URL;

export const fetchFileContent = async (filePath: string, projectId: string) => {
    try {
        const res = await axios.get(`${PROJECT_URL}/${projectId}/file-content`, {
            params: {
                filePath: filePath
            }
        });
        console.log("File content Fetch result: ", res);
        // return res.data.content || ''
        return res.data || ''
    } catch (error) {
        console.error(`Failed to fetch content for ${filePath}:`, error);
        return ''; // Return empty string as fallback
    }
}