import {  ConflictException, Injectable, UnauthorizedException  } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "./auth.entity";
import { Repository } from "typeorm";
import { CreateUserDto, LoginDto } from "./auth.dto";
import * as bcrypt from 'bcrypt';
import { ulid } from "ulid";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService,
      ) { }
      
      async login({username, password}: LoginDto): Promise<string> {
        const user = await this.userRepository .findOne({ where: { username } });
        if (!user) {  
          throw new UnauthorizedException({
            'message': "Validation failed",
            'error': 'Invalid username or password'
          }
            );
        }
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
          throw new UnauthorizedException({
            'message': "Validation failed",
            'error': 'Invalid username or password'
          });
        }
        const accessToken = await this.jwtService.signAsync({
          sub: user.id,
          username: user.username,
        })
        return accessToken;
      }

        async register({email, password,username}: CreateUserDto): Promise<User | null> {
          const existingUser = await this.userRepository.findOne({ where: [{ username }, { email }] });
          if (existingUser) {
            throw new  ConflictException({  
              'message': 'User already exists',
              'error': 'Username or email already taken'
            });
          }
          const passwordHash = await bcrypt.hash(password, 10); 
            const newUser =await this.userRepository.save(
              {
                id: ulid(),
                username,
                email,
                passwordHash: passwordHash,
              }
            )
            return newUser;
        }      
}