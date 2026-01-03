import { Inject, Injectable } from "@nestjs/common";
import OpenAI from "openai";
import { ChatCompletionMessageParam } from 'openai/resources/chat';
import { ResponseFormatType } from "src/shared/types/open_ai.types";

@Injectable()
export class AIService {
    constructor(@Inject("OPENAI_CLIENT") private readonly openai: OpenAI) {}
    async generateResponse(prompt: ChatCompletionMessageParam[], model: string, type: ResponseFormatType ): Promise<string>
    {
    const response = await this.openai.chat.completions.create({
        model: model,
        messages: prompt,
        response_format: {
            type: type,
        }
        
    })
    const content = response.choices[0].message.content ;
    if (!content) {
        throw new Error("No content returned from OpenAI");
    }
    return content;
}
}