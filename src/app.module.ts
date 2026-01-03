import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { QuizModule } from './modules/quiz/quiz.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { S3Module } from './infra/s3/s3.module';
import { AuthModule } from './modules/auth/auth.module';
import { User } from './modules/auth/auth.entity';
import { Quiz, Choice, Question } from './modules/quiz/quiz.entity';
import { File } from './modules/file/file.entity';
import { GoogleModule } from './modules/google/google.module';
import { JwtModule } from '@nestjs/jwt';
import { OAuthToken } from './modules/oauth/oauth-token.entity';
import { OAuthState } from './modules/oauth/oatuh-state.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    S3Module,
    TypeOrmModule.forRoot({
    type: "postgres",
    url: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    entities: [User, Quiz,File, Choice, Question, OAuthToken, OAuthState],
    synchronize: true,
    }  ), 
    JwtModule.register({
                global: true,
                secret: process.env.JWT_SECRET || 'supersecretkey',
                signOptions: { expiresIn: '1h' },
            }),
    GoogleModule,
    AuthModule,
     QuizModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
