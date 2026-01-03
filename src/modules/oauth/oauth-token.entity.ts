import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn, Unique } from "typeorm";

@Entity("oauth_tokens")
@Unique(['userId', 'provider'])
export class OAuthToken {
    @PrimaryColumn('varchar')
    id: string;

    @Column()
    userId: string;

    @Column()
    provider: string

    @Column("text")
    refreshToken: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;



}