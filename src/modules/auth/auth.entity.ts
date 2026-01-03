import { Column, Entity, PrimaryColumn, CreateDateColumn, UpdateDateColumn, Unique, } from "typeorm";

@Entity({name: 'users'})
export class User {
    @PrimaryColumn('varchar')
    id: string;
    
    @Column({unique: true})
    username: string;

    @Column({ unique: true })
    email: string;

    @Column({name: 'password_hash'})
    passwordHash: string;


    @CreateDateColumn({name: 'created_at'})
    createdAt: Date;

    @UpdateDateColumn({name: 'updated_at'})
    updatedAt: Date;
}