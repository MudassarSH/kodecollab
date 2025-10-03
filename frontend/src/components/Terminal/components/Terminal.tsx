import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import "@xterm/xterm/css/xterm.css"
import type React from 'react'
import { useEffect, useRef } from 'react'
import { WebLinksAddon } from '@xterm/addon-web-links'
import { authEnpoints } from '@/endpoints/auth.endpoints'

interface XterminalProps {
    projectName: string;
    projectLanguage: string;
}

const WS_URL = import.meta.env.VITE_TERMINAL_SOCKET_URL

const XTerminal: React.FC<XterminalProps> = ({ projectName, projectLanguage }) => {
    const xterRef = useRef<HTMLDivElement>(null);
    const terminal = useRef<Terminal | null>(null);
    const fitAddon = useRef<FitAddon | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const hasInitialized = useRef<boolean>(false)
    const { user } = authEnpoints();

    useEffect(() => {
        terminal.current = new Terminal({
            fontSize: 16,
            cursorBlink: true,
            theme: { background: '#23272e' },
            scrollback: 10000,
            convertEol: true
        });

        fitAddon.current = new FitAddon();
        terminal.current.loadAddon(fitAddon.current);
        terminal.current.loadAddon(new WebLinksAddon())

        terminal.current.open(xterRef.current as HTMLDivElement)
        fitAddon.current.fit();

        wsRef.current = new WebSocket(WS_URL);


        wsRef.current.onopen = () => {
            console.log("Connected");
            console.log("UserId is: ", user.id);
            terminal.current?.write("Connected to sandbox...\r\n")

            terminal.current.write(`Initializing terminal for ${projectName}\r\n`)

            const initalData = {
                userId: user?.id,
                projectName: projectName,
                projectLang: projectLanguage,
            }

            wsRef.current.send(JSON.stringify(initalData))
        }

        wsRef.current.onmessage = (event) => {
            console.log("Message from server: ", event.data)
            terminal.current?.write(event.data)
        }

        wsRef.current.onclose = () => {
            console.log("Connection of websocket is cloesed");
            terminal.current?.write("\r\nDisconnected from server.\r\n")
            hasInitialized.current = false
        }

        wsRef.current.onclose = (error) => {
            console.error('WebSocket error:', error);
            terminal.current?.write(`\r\nWebSocket error. Check console for details.\r\n. The error is : ${error}`);
        }

        terminal.current.onData((data) => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                // console.log('Sending data to server: ', data)
                wsRef.current.send(data)
            }
        })

        const handleResize = () => {
            fitAddon.current?.fit();
        };
        window.addEventListener('resize', handleResize);

        return () => {
            terminal.current?.dispose();
            wsRef.current?.close();
            window.removeEventListener("resize", handleResize)
        }
    }, [])



    return (
        <>
            <div
                ref={xterRef}
                style={{
                    width: '100%',
                    height: '100%', // Adjust height as needed
                    background: '#23272e',
                    padding: '6px',
                    overflow: 'auto',
                    overflowY: 'scroll'
                }}
            />
        </>
    )
}

export default XTerminal
