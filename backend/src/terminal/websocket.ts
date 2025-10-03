import { WebSocketServer, WebSocket } from 'ws'
import http from 'http'
import { attachToContainer, createSandboxContainerForUser } from './index';
import { Container } from 'dockerode';
import { Duplex } from 'stream';


export function SandboxToWebsocket(httpServer: http.Server) {
    const wss = new WebSocketServer({ noServer: true })
    wss.on("connection", async (ws) => {
        console.log("Client Connected");
        let container: Container | undefined;
        let stream: Duplex | undefined;

        ws.once("message", async (initialMessage) => {
            try {
                console.log("intial message is: ", JSON.parse(initialMessage.toString()));
                const { userId, projectName, projectLang } = JSON.parse(initialMessage.toString());
                if (!userId || !projectName || !projectLang) {
                    ws.send(JSON.stringify({ error: "Missing Either user or project name" }));
                    ws.close();
                    return
                }
                const sandbox = await createSandboxContainerForUser(userId, projectName, projectLang);
                container = sandbox.container;
                const sessionId = sandbox.sessionId;
                console.log(`started sandbox ${sessionId}\r\n`);

                const inspect = await container.inspect();

                stream = await attachToContainer(container) as Duplex;

                if (stream) {
                    stream.on('data', (data: any) => {
                        // console.log("Data is: ", data.toString())
                        if (ws.readyState === ws.OPEN) {
                            ws.send(data.toString())
                        }
                    });

                    stream.on('end', () => {
                        console.log(`Container stream ended for session id ${sessionId}`);
                        if (ws.readyState === ws.OPEN) {
                            ws.send(JSON.stringify({ event: "container_exited", sessionId }));
                            ws.close()
                        }
                    });

                    stream.on('error', (err: any) => {
                        console.error(`Container stream error for ${sessionId}:`, err);
                        if (ws.readyState === ws.OPEN) {
                            ws.send(JSON.stringify({ error: 'Stream got error', details: err.message }));
                            ws.close();
                        }
                    });
                }

                ws.on('message', async (runtimeMsg) => {
                    const msgStr = runtimeMsg.toString();

                    let data
                    try {
                        data = JSON.parse(msgStr)
                    } catch (error) {
                        data = null
                    }
                    console.log("Data is:", data);
                    if (data && data.type === 'resize' && container) {
                        await container.resize({ h: data.rows, w: data.columns })
                    } else {
                        if (stream && !stream.writableEnded) {
                            stream.write(msgStr);
                        } else {
                            console.warn('Attempted to write to a closed or non-existent stream.');
                        }
                    }
                })

                ws.send(JSON.stringify(`Session ${sessionId} created\r\n`))
            } catch (error: any) {
                console.error('Error handling initial WebSocket message:', error);
                if (ws.readyState === ws.OPEN) {
                    ws.send(JSON.stringify({ error: 'Failed to create sandbox container', details: error.message }));
                }
                ws.close();
            }
        })

        ws.on('close', async () => {
            if (stream) {
                stream.end();
                stream.removeAllListeners();
            }

            if (container) {
                try {
                    console.log(`Stopping and removing container...`);
                    // Add a timeout to stop, otherwise it can hang
                    await container.stop({ t: 5000 }).catch(err => console.warn('Error during container stop (ignoring, proceeding to remove):', err));
                    await container.remove();
                    console.log('Container stopped and removed.');
                } catch (error) {
                    // This catch is for remove, stop errors are handled by the inner catch
                    console.error('Error removing container:', error);
                }
            }
        })

        ws.on('error', (err) => {
            console.error('WebSocket error:', err);
        });
    })
    return wss;
}