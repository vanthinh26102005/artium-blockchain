import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateConversationDto {
  @ApiProperty({
    description: 'User IDs to talk to; the signed-in user is always included',
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '987fcdeb-51a2-43d1-b789-012345678901',
    ],
    isArray: true,
    type: [String],
  })
  @IsArray()
  @IsNotEmpty({ message: 'Participants are required' })
  @ArrayMinSize(1, { message: 'At least 1 participant is required' })
  @IsString({ each: true })
  participantIds: string[];

  @ApiProperty({
    description: 'Optional conversation title',
    example: 'Artwork Discussion',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;
}
