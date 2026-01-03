
import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { Quiz } from "../quiz/quiz.entity";
import { User } from "../auth/auth.entity";

@Entity({
    name: 'files'   
})
export class File {
    @PrimaryColumn()
    id: string;

    @ManyToOne(() => Quiz, (quiz) => quiz.id)
    @JoinColumn({ name: 'quiz_id' })
    quiz: Quiz;
    
    quiz_id: string;

    @Column()
    path: string;

    @Column()
    original_name: string;

    @Column()
    mime_type: string;

    @Column()
    size: number;

    @Column()
    is_image: boolean;
}