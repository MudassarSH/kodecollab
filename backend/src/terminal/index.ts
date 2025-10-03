import Docker from 'dockerode';
import path from 'path';
import { v4 as uuid4 } from 'uuid'

const docker = new Docker();

function getDockerImageByLang(lang: string) {
    const normalizeLang = lang.toUpperCase().trim();

    switch (normalizeLang) {
        case 'JAVASCRIPT':
        case 'TYPESCRIPT':
            return 'nodejs-image';

        case 'PYTHON':
            return 'python-image';

        case 'JAVA':
            return 'java-image';

        case 'C':
            return 'c-image';

        default:
            console.warn(`Unknown language: ${lang}. Defaulting to nodejs-image`);
            return 'nodejs-image';
    }
}

export async function createSandboxContainerForUser(userId: string, projectName: string, projectLanguage: string) {
    const absPath = path.resolve(process.cwd(), 'files', userId, projectName);
    const containerPath = '/workspace';
    const sessionId = uuid4();

    const dockerLanguage = getDockerImageByLang(projectLanguage)
    try {
        const container = await docker.createContainer({
            Image: dockerLanguage,
            name: `sanbox-${sessionId}`,
            Tty: true,
            Cmd: ['/bin/bash'],
            AttachStderr: true,
            AttachStdin: true,
            AttachStdout: true,
            OpenStdin: true,
            HostConfig: {
                Binds: [`${absPath}:${containerPath}`],
                CpuQuota: 100000, 
                Memory: 512 * 1024 * 1024, 
                NetworkMode: 'none',
                AutoRemove: true
            },
            User: 'sandboxuser',
            WorkingDir: containerPath
        });
        await container.start();
        return { container, sessionId }

    } catch (error: any) {
        console.error('Error creating container:', error);
        throw new Error('Failed to create sandbox container');
    }
}

export async function attachToContainer(container: Docker.Container) {
    // Attach to the container's STDIN, STDOUT, and STDERR
    const stream = await container.attach({
        stream: true,
        stdin: true,
        stdout: true,
        stderr: true,
        hijack: true,
    });
    return stream;
}