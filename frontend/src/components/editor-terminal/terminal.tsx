import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import "@xterm/xterm/css/xterm.css"
import type React from 'react'
import { useEffect, useRef } from 'react'
import { WebLinksAddon } from '@xterm/addon-web-links'

const WS_URL = import.meta.env.VITE_SOCKET_URL

const XTerminal: React.FC = () => {
  const xterRef = useRef<HTMLDivElement>(null);
  const terminal = useRef<Terminal | null>(null);
  const fitAddon = useRef<FitAddon | null>(null);
  const wsRef = useRef<WebSocket | null>(null);


  useEffect(() => {
    terminal.current = new Terminal({
      fontSize: 16,
      cursorBlink: true,

      theme: { background: '#23272e' }
    });

    fitAddon.current = new FitAddon();
    terminal.current.loadAddon(fitAddon.current);
    terminal.current.loadAddon(new WebLinksAddon())

    terminal.current.open(xterRef.current as HTMLDivElement)
    fitAddon.current.fit();




    wsRef.current = new WebSocket(WS_URL);


    wsRef.current.onopen = () => {
      console.log("Connected");
      terminal.current?.write("Connected to sandbox...\r\n")
    }

    wsRef.current.onmessage = (event) => {
      console.log("Message from server: ", event.data)
      terminal.current?.write(event.data)
    }

    wsRef.current.onclose = () => {
      console.log("Connection of websocket is cloesed");
      terminal.current?.write("\r\nDisconnected from server.\r\n")
    }

    wsRef.current.onclose = (error) => {
      console.error('WebSocket error:', error);
      terminal.current?.write(`\r\nWebSocket error. Check console for details.\r\n. The error is : ${error}`);
    }

    terminal.current.onData((data) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        console.log('Sending data to server: ', data)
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
    <div
      ref={xterRef}
      style={{
        width: '100%',
        height: 'calc(100vh - 20px)', // Adjust height as needed
        background: '#23272e',
        borderRadius: '8px',
        overflow: 'hidden'
      }}
    />
  )
}

export default XTerminal