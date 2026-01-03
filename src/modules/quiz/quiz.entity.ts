import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn } from "typeorm";
import { User } from "../auth/auth.entity";

@Entity({
    name: 'quizzes'
})
export class Quiz {
    @PrimaryColumn('varchar')
    id: string;

    @Column()
    amount: number;

    @ManyToOne(() => User, (user: any) => user.id)
    @JoinColumn({ name: 'user_id' })
    user: User;
    

    @Column()
    topic: string;

    @Column('text',{nullable: true})
    link_form: string;

    @OneToMany(() => Question, (question) => question.quiz)
    questions: Question[];

}


@Entity({
    name: 'questions'
})
export class Question{
    @PrimaryColumn('varchar')
    id:string;

    
    @ManyToOne(() => Quiz, (quiz) => quiz.id)
    @JoinColumn({ name: 'quiz_id' })
    quiz: Quiz;

    @Column()
    question_text:string;

    @Column()
    question_type:string;

    @OneToMany(() => Choice, (choice) => choice.question)
    choices: Choice[];
}

@Entity({
    name: 'choices'
})
export class Choice{
    @PrimaryColumn('varchar')
    id:string;

    
    @ManyToOne(() => Question, (question) => question.id)
    @JoinColumn({ name: 'question_id' })
    question: Question;


    @Column()
    choice_text:string;

    @Column()
    is_correct:boolean;
}