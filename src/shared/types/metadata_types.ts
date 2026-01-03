export type FileMetadata = {
    id : string;
    original_name: string;
    mime_type: string;
    size: number;
    path: string;
    is_image: boolean;
}
export type PromptMetadata = {
    type: 'image_url';
    image_url: {
        url: string;
    };
}
export type QuizMetadata = {
    id: string;
    user_id: string;
    amount: number;
    topic: string;
}

export type QuestionMetadata = {
    id: string;
    quiz_id: string;
    question_text: string;
    question_type: 'multiple_choice' | 'true_false' | 'short_answer';
    choices: ChoiceMetadata[];
}

export type ChoiceMetadata = {
    id: string;
    question_id: string;
    choice_text: string;
    is_correct: boolean;
}