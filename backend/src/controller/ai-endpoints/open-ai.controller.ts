import axios from "axios";
import { Request, Response } from "express";

export const aiCall = async (req: Request, res: Response) => {

    try {


        const { prompt, model, max_tokens, temperature } = req.body;
        const headers = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.OPEN_AI_KEY}`
        }

        // const url

        const data = {
            model: model,
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful code completion assistant. Provide concise, relevent code completion.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: parseInt(max_tokens) || 120,
            temperature: parseInt(temperature) || 0.1,
            stop: [`\n\n`]
        }

        console.log('Making request to OpenAI with:', {
            model: data.model,
            max_tokens: data.max_tokens,
            temperature: data.temperature
        });
        const response = await axios.post('https://api.openai.com/v1/chat/completions', data, {
            headers: headers,
            timeout: 10000,
        })
        console.log('OpenAI response received successfully');

        console.log(response);
        console.log("Choices are: ", response.data.choices);

        const completionText = response.data.choices[0].message.content || '';
        const rdata = response.data
        res.status(200).json({
            success: true,
            data: {
                completion: completionText,
                usage: response.data.usage
            }
        })
    } catch (error: any) {
        console.error('OpenAI API Error:', error.response?.data || error.message);

        res.status(500).json({
            success: false,
            error: 'Failed to get AI completion',
            details: error.response?.data?.error?.message || error.message
        });
    }
}

export const healthCheck = async (req:Request, res:Response) => {
    res.status(200).json({
        success: true,
        message: 'AI service is running',
        timestamp: new Date().toISOString()
    })
}