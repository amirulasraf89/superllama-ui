import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity()
export class ChatHistory {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    userMessage!: string;

    @Column("text")
    aiMessage!: string;

    @CreateDateColumn()
    createdAt!: Date;
}
