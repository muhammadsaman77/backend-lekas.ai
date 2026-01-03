import { Module } from "@nestjs/common";
import { openaiProvider } from "./openai.providers";

@Module({
    providers: [...openaiProvider],
    exports: [...openaiProvider],
})
export class OpenAIModule {}