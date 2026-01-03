import { Module } from "@nestjs/common";
import { QuizController } from "./quiz.controller";
import { QuizService } from "./quiz.service";
import { AIModule } from "../ai/ai.module";
import { FileModule } from "../file/file.module";
import { GoogleModule } from "../google/google.module";
import { Type } from "class-transformer";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Quiz } from "./quiz.entity";


@Module({
    controllers: [QuizController],
    imports: [TypeOrmModule.forFeature([Quiz]), AIModule, FileModule, GoogleModule],
    providers: [
        QuizService,
    ],
})
export class QuizModule {}