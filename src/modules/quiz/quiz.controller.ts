import { Body, Controller, FileTypeValidator, Get, MaxFileSizeValidator, Param, ParseFilePipe, Post, Req, UploadedFile, UploadedFiles, UseGuards, UseInterceptors } from "@nestjs/common";
import { QuizService } from "./quiz.service";
import { GenerateQuizDto } from "./quiz.dto";
import {  FilesInterceptor } from "@nestjs/platform-express";
import { AuthGuard } from "src/common/guards/auth.guard";
import { ValidationPipe } from "src/common/pipes/validation.pipe";
import { BaseResponseDto } from "src/common/responses/base-response.dto";


@Controller('quizzes')
export class QuizController {
    constructor(
        private readonly quizService: QuizService,
        
    ) {
    }
    @Get()
    @UseGuards(AuthGuard)
    async getQuizzes() {
        const quizzes = await this.quizService.getQuizzes();
        return new BaseResponseDto("Get quizzes successfully", {
            quizzes
        });
    }

    @Post()
    @UseGuards(AuthGuard)
    @UseInterceptors(FilesInterceptor('files'))
    async generateQuiz(
        @Body(new ValidationPipe()) { amount}: GenerateQuizDto, 
        @UploadedFiles(new ParseFilePipe({
            validators: [
                new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }), // 2 MB
                new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif)$/ }),
            ],
        })) files: Array<Express.Multer.File>,
        @Req() req: any) {
        
            
        
        const newQuiz = await this.quizService.generateQuizFromImages(
            files,
            req.user.sub,
            amount
        );
        return {
            message: "Quiz generated successfully",
            payload: {
                quiz_id: newQuiz
            }
            
        }
    }

    @Post(":id/export")
    @UseGuards(AuthGuard)
    async exportQuiz(@Param('id') id: string, @Req() req: any) {
        const exportLink = await this.quizService.exportQuizToGoogleForms(id, req.user.sub);
        return new BaseResponseDto("Export quiz successfully", {
            link_form : exportLink
        });
    }
}