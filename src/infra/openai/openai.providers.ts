
import OpenAI from "openai"
import { Provider } from "@nestjs/common"
export const openaiProvider: Provider[] = [
    {
        provide: 'OPENAI_CLIENT',
        useFactory: () => {
            const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
            return openai;
        },
    }
]