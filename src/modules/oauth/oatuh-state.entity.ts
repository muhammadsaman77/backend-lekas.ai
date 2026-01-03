import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity("oauth_states")
export class OAuthState {
    @PrimaryColumn()
    state: string;
    
    @Column()
    userId: string;

    @Column()
    expiresAt: Date;
}