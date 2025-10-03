import { Request, Response } from "express";


export function textToJson(req: Request, res: Response): void {
    let rawText = '';

    req.on('data', (chunk: Buffer) => {
        rawText += chunk.toString('utf-8');
    })

    req.on('end', () => {
        console.log("The raw text is: ", rawText)
        if (typeof rawText !== 'string') {
            console.error("Error: Input 'rawText' must be a string.");
            return res.status(400).json({ error: "Invalid input" });
        }
        const formattedText = rawText
            .replace(/"/g, '\\"')
            .replace(/\n/g, '\\n');

        const jsonOutput = JSON.stringify({ code: formattedText })
        console.log("Json Output is: ", jsonOutput);
        res.status(200).send(jsonOutput); // Enclose in double quotes for JSON string
    });

    req.on('error', (err) => {
        console.error("Error reading request body:", err);
        res.status(500).json({ error: "Failed to read request body" });
    });

}

interface TextProps {
    inputText?: string;
    language?: string;
}

export function txtToJSON({ inputText, language }: TextProps): {
    type: string;
    original: string;
    lines: { line: number; content: string }[];
    lineCount: number;
} {
    console.log("This is the input text: ", inputText);
    const normalizedText = inputText?.replace(/\r\n?/g, '\n')

    const lineArray = normalizedText?.split('\n').map((content, idx) => ({
        line: idx + 1,
        content
    }));

    return {
        type: language || 'plain',
        original: inputText as string,
        lines: lineArray as [],
        lineCount: lineArray?.length as number,
    }

}
const jsCode = `import express from 'express'
import http from 'http'
import dotenv from 'dotenv';
dotenv.config();
import { SetupWebsocket } from './websocket/connection';
import roomRoutes from './routes/roomRoutes';
import prismaDb from './lib/prismaDb';
import userRoutes from './routes/userAuthRoutes';
import cookieParser from 'cookie-parser'
import fileRoutes from './routes/fileRoutes';
import bodyParser from 'body-parser';

const app = express()
app.use(express.json({limit: '50mb'}));
app.use(cookieParser());


// app.use(bodyParser.text());
app.use(bodyParser.json());
const port = 3000

app.get('/', (req, res) => {
res.send('Hello World!')
})

// Test database connection
async function testConnection() {
try {
await prismaDb.$connect();
console.log('✅ Successfully connected to PostgreSQL database');
} catch (error) {
console.error('❌ Error connecting to database:', error);
} finally {
await prismaDb.$disconnect();
}
}

const wServer = http.createServer(app);

SetupWebsocket(wServer);

//Api Routes
app.use('/session', roomRoutes)
app.use('/api/v1/auth', userRoutes)
app.use('/api/v1/files', fileRoutes)

wServer.listen(port, () => {
testConnection()
console.log(\`Example app listening on port \${ port }\`)
})`


// const result = txtToJSON({inputText: jsCode, language:'javascript'});
// console.log(JSON.stringify(result, null, 2));