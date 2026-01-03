import { Injectable } from "@nestjs/common";
import { ChatCompletionMessageParam } from "openai/resources";
import { AIService } from "../ai/ai.service";
import pLimit from 'p-limit';
import { ChoiceMetadata, FileMetadata, PromptMetadata, QuestionMetadata, QuizMetadata } from "src/shared/types/metadata_types";
import { FileService } from "../file/file.service";
import { ulid } from "ulid";
import { DataSource, Repository } from "typeorm";
import { GoogleService } from "../google/google.service";
import { InjectRepository } from "@nestjs/typeorm";
import { Quiz } from "./quiz.entity";

@Injectable()
export class QuizService {
    constructor(
        private readonly dataSource: DataSource,
        private readonly aiService: AIService,
        private readonly fileService: FileService,
        private readonly googleService: GoogleService,
        @InjectRepository(Quiz) private readonly quizRepository: Repository<Quiz>,
    ) { }

    async saveAllFilesToS3(files: Express.Multer.File[]) {
        const limit = pLimit(3);
        const fileMetadata: FileMetadata[] = [];
        const promptMetadata: PromptMetadata[] = [];
        await Promise.all(
            files.map(file => limit(async () => {

                const body =  file.buffer;
                const base64 = Buffer.from(body).toString('base64');
                const keyName = `files/${Date.now()}_${file.originalname}`;
                fileMetadata.push({
                    id: ulid(),
                    original_name: file.originalname,
                    mime_type: file.mimetype,
                    size: file.size,
                    path: keyName,
                    is_image: file.mimetype.startsWith('image/'),
                })
                promptMetadata.push({
                    type: "image_url",
                    image_url: {
                        url: `data:${file.mimetype};base64,${base64}`,
                    }
                });

                return this.fileService.uploadFileToS3(file, keyName)
            }))
        );
        return { fileMetadata, promptMetadata };;
    }

    async buildPromptQuiz(promptMetadata: PromptMetadata[], amount: number): Promise<ChatCompletionMessageParam[]> {
        const validFileParts = promptMetadata.filter(part => part !== null);
        return [
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: `Kamu adalah seorang guru yang sedang membuat kuis untuk siswa. Buatlah kuis dengan ${amount} pertanyaan berdasarkan gambar yang diberikan. Setiap pertanyaan harus memiliki 5 pilihan jawaban, dan hanya satu jawaban yang benar. Gunakan bahasa Indonesia. `,
                    },
                    ...validFileParts,
                ]
            },
            {
                role: "user",
                content: `Buatlah quiz dalam format JSON dengan struktur berikut: 
                    {
                        "amount": ${amount},
                        "topic": "Topik Kuis",
                        "questions": [
                            {
                                "question_text": "Pertanyaan",
                                "question_type": "multiple_choice",
                                "choices": [
                                    {
                                        "choice_text": "Pilihan A",
                                        "is_correct": true
                                    },
                                    {
                                        "choice_text": "Pilihan B",
                                        "is_correct": false
                                    },
                                    {
                                        "choice_text": "Pilihan C",
                                        "is_correct": false
                                    },
                                    {
                                        "choice_text": "Pilihan D",
                                        "is_correct": false
                                    },
                                    {
                                        "choice_text": "Pilihan E",
                                        "is_correct": false
                                    }
                                ]
                    }`
            }
        ]
    }

    async visionGenerateQuiz(prompt: ChatCompletionMessageParam[], user_id: string) {
        const content = await this.aiService.generateResponse(
            prompt,
            "gpt-4o-mini",
            "json_object"
        );
        if (!content) {
            throw new Error("No content returned from OpenAI");
        }
        const quizData = JSON.parse(content);
        const quizMetadata: QuizMetadata = {
            id: ulid(),
            user_id: user_id,
            amount: quizData.amount,
            topic: quizData.topic,
        };
        const questionMetadata: QuestionMetadata[] = quizData.questions.map((question: any) => ({
            id: ulid(),
            quiz_id: quizMetadata.id,
            question_text: question.question_text,
            question_type: question.question_type,
            choices: question.choices,
        }));
        const choiceMetadata: ChoiceMetadata[] = [];
        questionMetadata.forEach((question, index) => {
            question.choices.forEach((choice: any) => {
                choiceMetadata.push({
                    id: ulid(),
                    question_id: questionMetadata[index].id,
                    choice_text: choice.choice_text,
                    is_correct: choice.is_correct,
                });
            });
        });

        return { quizMetadata, questionMetadata, choiceMetadata };

    }

    async saveQuizToDb(quizMetadata: QuizMetadata, fileMetadata: FileMetadata[], questionMetadata: QuestionMetadata[], choiceMetadata: ChoiceMetadata[]) {
     const queryRunner = this.dataSource.createQueryRunner();

     await queryRunner.connect();
     await queryRunner.startTransaction()
     try {
        await queryRunner.manager.insert('quizzes', {
            id: quizMetadata.id,
                    amount: quizMetadata.amount,
                    topic: quizMetadata.topic,
                    user_id: quizMetadata.user_id,
        });
        await queryRunner.manager.insert('files', fileMetadata);
        await queryRunner.manager.insert('questions', questionMetadata);
        await queryRunner.manager.insert('choices', choiceMetadata);
        await queryRunner.commitTransaction()
        console.log('All data inserted successfully');
     } catch (error) {
        console.error('Error inserting data:', error);
        await queryRunner.rollbackTransaction()
     }finally{
        await queryRunner.release();
     }

    }

    async generateQuizFromImages(files: (Express.Multer.File )[], user_id: string, amount: number) {
        
        const { fileMetadata, promptMetadata } = await this.saveAllFilesToS3(files);
        console.log('Prompt Metadata:', promptMetadata);
        const prompt = await this.buildPromptQuiz(promptMetadata, amount);
        console.log('Prompt for AI:', prompt);
        const { quizMetadata, questionMetadata, choiceMetadata } = await this.visionGenerateQuiz(prompt, user_id);
        console.log('Quiz Metadata:', quizMetadata);
        const quizId = await this.saveQuizToDb(quizMetadata, fileMetadata, questionMetadata, choiceMetadata);
        console.log('Quiz saved with ID:', quizMetadata.id);
        console.log(quizId);
        return quizId;
    }
    async getQuizzes() {
        return this.quizRepository.find();
    }

    async getQuizByIdWithQuestions(quizId: string) {
        return this.quizRepository.findOne({ where: { id: quizId }, relations: ['questions', 'questions.choices'] });
    }

    async exportQuizToGoogleForms(quizId: string, userId: string) {
        
        const quiz = await this.getQuizByIdWithQuestions(quizId);
        const {forms, response} = await this.googleService.exportGoogleForm(userId, `Quiz ${quiz?.topic}` );
        await forms.forms.batchUpdate({
            formId: response.data.formId!,
            requestBody: {
                requests: [
                    {createItem: {
                        item: {
                            title: "Nama Lengkap",
                            textItem: {
                                paragraph: false,
                            }
                        },
                        location: {
                            index: 0,
                        }
                    }},
                    ...quiz!.questions.map((question) => ({
                        createItem: {
                            item: {
                                title: question.question_text,
                                questionItem: {
                                    question: {
                                        required: true,
                                        grading: {
                                            pointValue: 1,
                                            correctAnswers: {
                                                answers: question.choices
                                                    .filter(choice => choice.is_correct)
                                                    .map(choice => ({
                                                        value: choice.choice_text
                                                    }))
                                            }
                                        },                                        
                                        choiceQuestion: {

                                            type: 'RADIO',
                                            options: question.choices.map((choice) => ({
                                                value: choice.choice_text,

                                            })),
                                            shuffle: false,
                                        },
                                    },
                                },
                            },
                            location: {
                                index: 0,
                            },
                        },
                    })),
                ],
            },
        })
        return response.data.responderUri;
        
    }

}