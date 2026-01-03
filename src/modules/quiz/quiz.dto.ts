import { IsInt, IsNotEmpty, IsNumber, Max, Min } from "class-validator";
import { Transform } from "class-transformer";

export class GenerateQuizDto {
    @Transform(({ value }) => parseInt(value, 10))
    @IsInt()
    @Min(1)
    amount: number
}